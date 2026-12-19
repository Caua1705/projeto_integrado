def test_cadastro_e_login(client):
    dados = {
        "nome": "Maria",
        "cpf": "12345678900",
        "telefone": "85988887777",
        "email": "maria@escola.com",
        "senha": "segredo",
    }
    resposta = client.post("/auth/registrar", json=dados)
    assert resposta.status_code == 200
    assert resposta.json()["perfil"] == "ALUNO"

    resposta = client.post("/auth/registrar", json=dados)
    assert resposta.status_code == 400

    resposta = client.post("/auth/login", json={"email": "maria@escola.com", "senha": "errada"})
    assert resposta.status_code == 401

    resposta = client.post("/auth/login", json={"email": "maria@escola.com", "senha": "segredo"})
    assert resposta.status_code == 200
    token = resposta.json()["access_token"]

    resposta = client.get("/usuarios/eu", headers={"Authorization": f"Bearer {token}"})
    assert resposta.status_code == 200
    assert resposta.json()["email"] == "maria@escola.com"


def test_restricao_por_perfil(client, aluno, admin):
    assert client.get("/usuarios").status_code == 401
    assert client.get("/usuarios", headers=aluno).status_code == 403
    assert client.get("/usuarios", headers=admin).status_code == 200


def test_recuperacao_de_senha(client, aluno):
    resposta = client.post("/auth/esqueci-senha", json={"email": "naoexiste@escola.com"})
    assert resposta.status_code == 404

    resposta = client.post("/auth/esqueci-senha", json={"email": "aluno@escola.com"})
    assert resposta.status_code == 200
    token = resposta.json()["token_recuperacao"]

    resposta = client.get("/usuarios/eu", headers={"Authorization": f"Bearer {token}"})
    assert resposta.status_code == 401

    resposta = client.post("/auth/redefinir-senha", json={"token": "invalido", "senha_nova": "nova123"})
    assert resposta.status_code == 400

    resposta = client.post("/auth/redefinir-senha", json={"token": token, "senha_nova": "nova123"})
    assert resposta.status_code == 200

    resposta = client.post("/auth/login", json={"email": "aluno@escola.com", "senha": "senha123"})
    assert resposta.status_code == 401
    resposta = client.post("/auth/login", json={"email": "aluno@escola.com", "senha": "nova123"})
    assert resposta.status_code == 200
