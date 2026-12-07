from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import usuario_logado
from app.models.favorito import Favorito
from app.models.usuario import Usuario
from app.repositories import favorito as favorito_repositorio
from app.repositories import livro as livro_repositorio
from app.schemas.favorito import FavoritoResposta

router = APIRouter()


@router.post("/favoritos/{livro_id}", response_model=FavoritoResposta)
def favoritar_livro(
    livro_id: int,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    if not livro_repositorio.buscar_por_id(db, livro_id):
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    if favorito_repositorio.buscar(db, usuario.id, livro_id):
        raise HTTPException(status_code=400, detail="Livro já está nos favoritos")
    favorito = Favorito(usuario_id=usuario.id, livro_id=livro_id)
    return favorito_repositorio.criar(db, favorito)


@router.delete("/favoritos/{livro_id}", status_code=204)
def desfavoritar_livro(
    livro_id: int,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    favorito = favorito_repositorio.buscar(db, usuario.id, livro_id)
    if not favorito:
        raise HTTPException(status_code=404, detail="Livro não está nos favoritos")
    favorito_repositorio.deletar(db, favorito)


@router.get("/favoritos", response_model=list[FavoritoResposta])
def listar_favoritos(usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    return favorito_repositorio.listar_por_usuario(db, usuario.id)
