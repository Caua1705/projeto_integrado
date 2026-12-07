import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import exigir_perfil, usuario_logado
from app.models.livro import Livro
from app.models.registro_acesso import RegistroAcesso
from app.models.usuario import Perfil, Usuario
from app.repositories import livro as livro_repositorio
from app.repositories import registro_acesso as registro_acesso_repositorio
from app.schemas.livro import LivroAtualizar, LivroResposta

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
    dependencies=[Depends(usuario_logado)],
)
def listar_livros(
    titulo: str | None = None,
    autor: str | None = None,
    area_conhecimento: str | None = None,
    db: Session = Depends(get_db),
):
    return livro_repositorio.listar(db, titulo, autor, area_conhecimento)


@router.get("/livros/{id}", response_model=LivroResposta)
def visualizar_livro(
    id: int,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    livro = livro_repositorio.buscar_por_id(db, id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    registro = RegistroAcesso(usuario_id=usuario.id, livro_id=livro.id, tipo="VISUALIZACAO")
    registro_acesso_repositorio.criar(db, registro)
    return livro


@router.get("/livros/{id}/download")
def baixar_livro(
    id: int,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    livro = livro_repositorio.buscar_por_id(db, id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    if not os.path.exists(livro.arquivo_caminho):
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    registro = RegistroAcesso(usuario_id=usuario.id, livro_id=livro.id, tipo="DOWNLOAD")
    registro_acesso_repositorio.criar(db, registro)
    return FileResponse(
        livro.arquivo_caminho,
        media_type="application/pdf",
        filename=f"{livro.titulo}.pdf",
    )


@router.put(
    "/livros/{id}",
    response_model=LivroResposta,
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def atualizar_livro(id: int, dados: LivroAtualizar, db: Session = Depends(get_db)):
    livro = livro_repositorio.buscar_por_id(db, id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    return livro_repositorio.atualizar(db, livro, dados.model_dump(exclude_none=True))


@router.delete(
    "/livros/{id}",
    status_code=204,
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def deletar_livro(id: int, db: Session = Depends(get_db)):
    livro = livro_repositorio.buscar_por_id(db, id)
    if not livro:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    caminho = livro.arquivo_caminho
    livro_repositorio.deletar(db, livro)
    if os.path.exists(caminho):
        os.remove(caminho)
