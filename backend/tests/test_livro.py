from app.models.registro_acesso import RegistroAcesso
from tests.conftest import cadastrar_livro


def test_cadastro_e_consulta_com_filtro(client, aluno, admin):
    resposta = client.post(
        "/livros",
        headers=aluno,
        data={
            "titulo": "Proibido",
            "autor": "Aluno",
            "area_conhecimento": "Teste",
            "editora": "Teste",
            "ano_publicacao": 2020,
        },
        files={"arquivo": ("livro.pdf", b"%PDF-1.4", "application/pdf")},
    )
    assert resposta.status_code == 403

    cadastrar_livro(client, admin, "Dom Casmurro", "Machado de Assis", "Literatura")
    cadastrar_livro(client, admin, "Memórias Póstumas de Brás Cubas", "Machado de Assis", "Literatura")
    cadastrar_livro(client, admin, "Cálculo Volume 1", "James Stewart", "Matemática")

    resposta = client.get("/livros", headers=aluno)
    assert resposta.status_code == 200
    assert len(resposta.json()) == 3

    resposta = client.get("/livros", headers=aluno, params={"autor": "machado"})
    assert len(resposta.json()) == 2

    resposta = client.get("/livros", headers=aluno, params={"area_conhecimento": "Matemática"})
    titulos = [livro["titulo"] for livro in resposta.json()]
    assert titulos == ["Cálculo Volume 1"]


def test_favoritar_e_desfavoritar(client, aluno, livro):
    resposta = client.post(f"/favoritos/{livro['id']}", headers=aluno)
    assert resposta.status_code == 200

    resposta = client.post(f"/favoritos/{livro['id']}", headers=aluno)
    assert resposta.status_code == 400

    resposta = client.get("/favoritos", headers=aluno)
    assert [favorito["livro"]["id"] for favorito in resposta.json()] == [livro["id"]]

    resposta = client.delete(f"/favoritos/{livro['id']}", headers=aluno)
    assert resposta.status_code == 204

    resposta = client.get("/favoritos", headers=aluno)
    assert resposta.json() == []


def test_download_registra_acesso(client, db, aluno, livro):
    resposta = client.get(f"/livros/{livro['id']}/download", headers=aluno)
    assert resposta.status_code == 200
    assert resposta.headers["content-type"] == "application/pdf"
    assert resposta.content == b"%PDF-1.4 teste"

    registros = db.query(RegistroAcesso).filter(RegistroAcesso.tipo == "DOWNLOAD").all()
    assert len(registros) == 1
    assert registros[0].livro_id == livro["id"]
