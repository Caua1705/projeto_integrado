from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.livro import Livro
from app.models.registro_acesso import RegistroAcesso


def criar(db: Session, registro: RegistroAcesso):
    db.add(registro)
    db.commit()
    return registro


def contar_por_livro(db: Session, livro_id: int, tipo: str):
    return (
        db.query(RegistroAcesso)
        .filter(RegistroAcesso.livro_id == livro_id, RegistroAcesso.tipo == tipo)
        .count()
    )


def mais_acessados(db: Session):
    return (
        db.query(Livro, func.count(RegistroAcesso.id))
        .join(RegistroAcesso, RegistroAcesso.livro_id == Livro.id)
        .filter(RegistroAcesso.tipo == "VISUALIZACAO")
        .group_by(Livro.id)
        .order_by(func.count(RegistroAcesso.id).desc(), Livro.titulo)
        .limit(10)
        .all()
    )


def mais_baixados(db: Session):
    return (
        db.query(Livro, func.count(RegistroAcesso.id))
        .join(RegistroAcesso, RegistroAcesso.livro_id == Livro.id)
        .filter(RegistroAcesso.tipo == "DOWNLOAD")
        .group_by(Livro.id)
        .order_by(func.count(RegistroAcesso.id).desc(), Livro.titulo)
        .limit(10)
        .all()
    )
