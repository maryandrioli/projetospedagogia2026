"""Gera data/projetos.json a partir da planilha de respostas do formulário de envio.

Uso:
  GALERIA_CSV_URL="https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv" python scripts/atualizar_dados.py
  python scripts/atualizar_dados.py caminho/para/respostas.csv   (teste local)

As colunas são localizadas pelo início do título da pergunta, sem acentos e sem diferenciar
maiúsculas de minúsculas. Assim, pequenas mudanças no fim dos títulos não quebram a leitura.
Só entram na galeria as respostas com a autorização de publicação marcada e, se existir
uma coluna "Publicar" na planilha, com valor "sim" (ou TRUE, x) nessa coluna.
E-mails e observações para a professora nunca são copiados.
"""
import csv
import io
import json
import os
import re
import sys
import unicodedata
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SAIDA = Path(__file__).resolve().parent.parent / "data" / "projetos.json"

# chave interna -> início do título da pergunta (sem acentos, minúsculas)
COLUNAS = {
    "nome": "nome do projeto",
    "integrantes": "integrantes",
    "resumo": "resumo para a galeria",
    "tipos": "tipo de producao",
    "pergunta": "pergunta que orientou",
    "publico": "publico e faixa",
    "onde": "onde a proposta",
    "como_funciona": "como funciona",
    "acolhimento": "como a proposta acolhe",
    "percurso": "percurso do grupo",
    "referencias": "principais referencias",
    "turma": "turma",
    "modalidade": "modalidade do produto",
    "cultura": "cultura, territorio",
    "campo": "o que o campo mostrou",
    "conceitos": "conceitos centrais",
    "achado": "achado de campo",
    "versoes": "versoes do prototipo",
    "dimensoes": "as quatro dimensoes",
    "espacos": "biblioteca, escola e espaco",
    "integracao": "integracao",
    "capa": "imagem de capa",
    "fotos": "galeria de fotos",
    "descricao_imagens": "descricao das imagens",
    "video_link": "video (link)",
    "video_arquivo": "video (arquivo)",
    "audios": "audio ou podcast",
    "anexos": "anexos",
    "links": "links externos",
    "autorizacao": "autorizacao de publicacao",
    "licenca": "licenca",
    "publicar": "publicar",
    "carimbo": "carimbo de data",
}
ESPECIFICOS = ["modalidade", "cultura", "campo", "conceitos", "achado", "versoes", "dimensoes", "espacos", "integracao"]
MULTIPLAS = ["tipos", "publico", "onde"]


def normalizar(texto):
    texto = unicodedata.normalize("NFKD", texto or "").encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", texto).strip().lower()


def mapear_cabecalho(cabecalho):
    indices = {}
    for chave, inicio in COLUNAS.items():
        for i, titulo in enumerate(cabecalho):
            if normalizar(titulo).startswith(inicio):
                indices[chave] = i
                break
    return indices


def ids_drive(valor):
    return re.findall(r"(?:id=|/d/)([\w-]{20,})", valor or "")


def imagem_drive(file_id, largura=1600):
    # Funciona quando a pasta de uploads está compartilhada como "qualquer pessoa com o link: leitor".
    return f"https://drive.google.com/thumbnail?id={file_id}&sz=w{largura}"


def arquivo_drive(file_id):
    return f"https://drive.google.com/file/d/{file_id}/view"


def slug(texto):
    return re.sub(r"[^a-z0-9]+", "-", normalizar(texto)).strip("-")[:60] or "projeto"


def lista(valor):
    return [v.strip() for v in (valor or "").split(", ") if v.strip()]


def linhas_texto(valor):
    return [v.strip() for v in re.split(r"[\r\n]+", valor or "") if v.strip()]


def descricoes_fotos(valor):
    """Interpreta a descrição das imagens e devolve uma lista de {"legenda", "alt"} por foto.

    Aceita três formatos:
      - blocos "Foto 1 / Legenda: ... / Texto alternativo: ..." (o modelo sugerido no formulário);
      - lista numerada "1- ...", "2) ...", "3. ...";
      - uma linha por foto (texto livre).
    """
    texto = (valor or "").strip()
    if not texto:
        return []
    blocos = re.split(r"(?im)^\s*[*\-•]?\s*foto\s*\d+\s*[:.\-]?\s*$", texto)
    if len(blocos) > 1:
        saida = []
        for bloco in blocos[1:]:
            leg = re.search(r"(?is)legenda\s*:\s*(.+?)(?=^\s*[*\-•]?\s*texto alternativo\s*:|\Z)", bloco, re.M)
            alt = re.search(r"(?is)texto alternativo\s*:\s*(.+)", bloco)
            legenda = re.sub(r"\s+", " ", leg.group(1)).strip() if leg else ""
            alternativo = re.sub(r"\s+", " ", alt.group(1)).strip() if alt else ""
            if not legenda and not alternativo:
                alternativo = re.sub(r"\s+", " ", bloco).strip()
            saida.append({"legenda": legenda, "alt": alternativo or legenda})
        return saida
    itens = re.split(r"(?m)^\s*\d+\s*[-.)]\s*", texto)
    if len(itens) > 1:
        return [{"legenda": "", "alt": re.sub(r"\s+", " ", i).strip()} for i in itens[1:] if i.strip()]
    return [{"legenda": "", "alt": l} for l in linhas_texto(texto)]


def autorizado(linha, ix):
    if "autorizacao" in ix and not (linha[ix["autorizacao"]] or "").strip():
        return False
    if "publicar" in ix:
        return normalizar(linha[ix["publicar"]]) in {"sim", "s", "true", "verdadeiro", "x", "1", "publicar"}
    return True


def turma_de(valor):
    v = normalizar(valor)
    if v.startswith("ped2"):
        return "PED2"
    if v.startswith("ped4"):
        return "PED4"
    return None


def converter(linha, ix, cabecalho):
    def pega(k):
        if k not in ix or ix[k] >= len(linha):
            return ""
        valor = linha[ix[k]].strip()
        # Resposta que só repete o enunciado da pergunta (texto de ajuda colado) é tratada como vazia.
        titulo = normalizar(cabecalho[ix[k]])
        if titulo and normalizar(valor).startswith(titulo) and len(valor) < 220:
            return ""
        return valor

    turma = turma_de(pega("turma"))
    nome = pega("nome")
    if not turma or not nome:
        return None

    descricoes = descricoes_fotos(pega("descricao_imagens"))
    fotos = []
    ids_fotos = ids_drive(pega("fotos"))
    if len(descricoes) == 1 and len(ids_fotos) > 1:
        # Uma única descrição para várias fotos: vale para todas, com a posição de cada uma.
        base = descricoes[0]["alt"].rstrip(".")
        descricoes = [{"legenda": "", "alt": f"{base} (foto {i + 1} de {len(ids_fotos)})."} for i in range(len(ids_fotos))]
    for i, fid in enumerate(ids_fotos):
        d = descricoes[i] if i < len(descricoes) else {"legenda": "", "alt": ""}
        fotos.append({"src": imagem_drive(fid), "alt": d["alt"], "legenda": d["legenda"]})
    capa_ids = ids_drive(pega("capa"))

    video = None
    if pega("video_link"):
        video = {"url": pega("video_link").split()[0]}
    elif ids_drive(pega("video_arquivo")):
        video = {"url": arquivo_drive(ids_drive(pega("video_arquivo"))[0])}

    projeto = {
        "id": slug(turma + "-" + nome),
        "turma": turma,
        "nome": nome,
        "integrantes": linhas_texto(pega("integrantes")),
        "resumo": pega("resumo"),
        "tipos": lista(pega("tipos")),
        "pergunta": pega("pergunta"),
        "publico": lista(pega("publico")),
        "onde": lista(pega("onde")),
        "como_funciona": pega("como_funciona"),
        "acolhimento": pega("acolhimento"),
        "percurso": pega("percurso"),
        "referencias": pega("referencias"),
        "especificos": {k: pega(k) for k in ESPECIFICOS if pega(k)},
        "capa": imagem_drive(capa_ids[0]) if capa_ids else (fotos[0]["src"] if fotos else ""),
        "fotos": fotos,
        "video": video,
        "audios": [arquivo_drive(f) for f in ids_drive(pega("audios"))],
        "anexos": [arquivo_drive(f) for f in ids_drive(pega("anexos"))],
        "links": [l for l in re.split(r"\s+", pega("links")) if l.startswith("http")],
        "licenca": pega("licenca"),
        "_carimbo": pega("carimbo"),
    }
    return projeto


def ler_csv(origem):
    if re.match(r"https?://", origem):
        with urllib.request.urlopen(origem, timeout=60) as r:
            texto = r.read().decode("utf-8-sig")
    else:
        texto = Path(origem).read_text(encoding="utf-8-sig")
    return list(csv.reader(io.StringIO(texto)))


def main():
    origem = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("GALERIA_CSV_URL", "")
    if not origem:
        sys.exit("Informe o endereço CSV da planilha em GALERIA_CSV_URL ou como argumento.")
    linhas = ler_csv(origem)
    if not linhas:
        sys.exit("Planilha vazia.")
    ix = mapear_cabecalho(linhas[0])
    faltando = [k for k in ("nome", "turma") if k not in ix]
    if faltando:
        sys.exit(f"Colunas obrigatórias não encontradas: {faltando}. Cabeçalho lido: {linhas[0]}")

    por_id = {}
    for linha in linhas[1:]:
        linha = linha + [""] * (len(linhas[0]) - len(linha))
        if not autorizado(linha, ix):
            continue
        p = converter(linha, ix, linhas[0])
        if p:
            por_id[p["id"]] = p  # se houver envios repetidos, fica o mais recente (linhas vêm em ordem)
    projetos = sorted(por_id.values(), key=lambda p: (p["turma"], normalizar(p["nome"])))
    for p in projetos:
        p.pop("_carimbo", None)

    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    anterior = json.loads(SAIDA.read_text(encoding="utf-8")).get("projetos") if SAIDA.exists() else None
    if anterior == projetos:
        print("Sem alterações nos projetos.")
        return
    dados = {"atualizado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"), "projetos": projetos}
    SAIDA.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(projetos)} projeto(s) gravado(s) em {SAIDA}.")


if __name__ == "__main__":
    main()
