from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import exigir_perfil
from app.models.usuario import Perfil
from app.repositories import registro_acesso as registro_acesso_repositorio

router = APIRouter()


@router.get(
    "/estatisticas/mais-acessados",
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def livros_mais_acessados(db: Session = Depends(get_db)):
    resultado = registro_acesso_repositorio.mais_acessados(db)
    return [
        {"titulo": livro.titulo, "autor": livro.autor, "quantidade": quantidade}
        for livro, quantidade in resultado
    ]


@router.get(
    "/estatisticas/mais-baixados",
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def livros_mais_baixados(db: Session = Depends(get_db)):
    resultado = registro_acesso_repositorio.mais_baixados(db)
    return [
        {"titulo": livro.titulo, "autor": livro.autor, "quantidade": quantidade}
        for livro, quantidade in resultado
    ]
