from tests.conftest import cadastrar_livro


def test_estatisticas_restritas_ao_administrador(client, aluno):
    assert client.get("/estatisticas/mais-acessados", headers=aluno).status_code == 403
    assert client.get("/estatisticas/mais-baixados", headers=aluno).status_code == 403


def test_mais_acessados(client, aluno, admin):
    livro_a = cadastrar_livro(client, admin, "Livro A", "Autor A", "Area")
    livro_b = cadastrar_livro(client, admin, "Livro B", "Autor B", "Area")
    cadastrar_livro(client, admin, "Livro C", "Autor C", "Area")

    client.get(f"/livros/{livro_a['id']}", headers=aluno)
    client.get(f"/livros/{livro_b['id']}", headers=aluno)
    client.get(f"/livros/{livro_b['id']}", headers=aluno)
    client.get(f"/livros/{livro_b['id']}/download", headers=aluno)

    resposta = client.get("/estatisticas/mais-acessados", headers=admin)
    assert resposta.status_code == 200
    assert resposta.json() == [
        {"titulo": "Livro B", "autor": "Autor B", "quantidade": 2},
        {"titulo": "Livro A", "autor": "Autor A", "quantidade": 1},
    ]


def test_mais_baixados(client, aluno, admin):
    livro_a = cadastrar_livro(client, admin, "Livro A", "Autor A", "Area")
    livro_b = cadastrar_livro(client, admin, "Livro B", "Autor B", "Area")

    client.get(f"/livros/{livro_a['id']}/download", headers=aluno)
    client.get(f"/livros/{livro_a['id']}/download", headers=aluno)
    client.get(f"/livros/{livro_a['id']}/download", headers=aluno)
    client.get(f"/livros/{livro_b['id']}/download", headers=aluno)
    client.get(f"/livros/{livro_b['id']}", headers=aluno)

    resposta = client.get("/estatisticas/mais-baixados", headers=admin)
    assert resposta.status_code == 200
    assert resposta.json() == [
        {"titulo": "Livro A", "autor": "Autor A", "quantidade": 3},
        {"titulo": "Livro B", "autor": "Autor B", "quantidade": 1},
    ]
