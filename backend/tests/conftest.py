import os

os.environ["SECRET_KEY"] = "chave-de-teste"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models.usuario import Usuario
from app.seguranca import gerar_hash

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
SessaoTeste = sessionmaker(bind=engine)


@pytest.fixture
def db(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    Base.metadata.create_all(bind=engine)
    sessao = SessaoTeste()
    yield sessao
    sessao.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db):
    def get_db_teste():
        yield db

    app.dependency_overrides[get_db] = get_db_teste
    yield TestClient(app)
    app.dependency_overrides.clear()


def entrar(client, db, email, perfil):
    usuario = Usuario(
        nome="Teste",
        cpf="00000000000",
        telefone="85999999999",
        email=email,
        senha_hash=gerar_hash("senha123"),
        perfil=perfil,
    )
    db.add(usuario)
    db.commit()
    resposta = client.post("/auth/login", json={"email": email, "senha": "senha123"})
    return {"Authorization": f"Bearer {resposta.json()['access_token']}"}


@pytest.fixture
def aluno(client, db):
    return entrar(client, db, "aluno@escola.com", "ALUNO")


@pytest.fixture
def admin(client, db):
    return entrar(client, db, "admin@escola.com", "ADMINISTRADOR")


def cadastrar_livro(client, admin, titulo, autor, area):
    resposta = client.post(
        "/livros",
        headers=admin,
        data={
            "titulo": titulo,
            "autor": autor,
            "area_conhecimento": area,
            "editora": "Editora Teste",
            "ano_publicacao": 2020,
        },
        files={"arquivo": ("livro.pdf", b"%PDF-1.4 teste", "application/pdf")},
    )
    return resposta.json()


@pytest.fixture
def livro(client, admin):
    return cadastrar_livro(client, admin, "Dom Casmurro", "Machado de Assis", "Literatura")
