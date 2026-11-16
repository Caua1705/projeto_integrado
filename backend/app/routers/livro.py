import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import exigir_perfil
from app.models.livro import Livro
from app.models.usuario import Perfil
from app.repositories import livro as livro_repositorio
from app.schemas.livro import LivroResposta

router = APIRouter()


@router.post(
    "/livros",
    response_model=LivroResposta,
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def cadastrar_livro(
    titulo: str = Form(),
    autor: str = Form(),
    area_conhecimento: str = Form(),
    editora: str = Form(),
    ano_publicacao: int = Form(),
    arquivo: UploadFile = File(),
    db: Session = Depends(get_db),
):
    if arquivo.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="O arquivo deve ser um PDF")
    if livro_repositorio.buscar_por_titulo_e_autor(db, titulo, autor):
        raise HTTPException(status_code=400, detail="Livro já cadastrado com este título e autor")
    os.makedirs("uploads", exist_ok=True)
    caminho = f"uploads/{uuid4().hex}.pdf"
    with open(caminho, "wb") as destino:
        destino.write(arquivo.file.read())
    livro = Livro(
        titulo=titulo,
        autor=autor,
        area_conhecimento=area_conhecimento,
        editora=editora,
        ano_publicacao=ano_publicacao,
        arquivo_caminho=caminho,
    )
    return livro_repositorio.criar(db, livro)


@router.get(
    "/livros",
    response_model=list[LivroResposta],
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def listar_livros(db: Session = Depends(get_db)):
    return livro_repositorio.listar(db)
