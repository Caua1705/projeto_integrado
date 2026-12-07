from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.livro import Livro


def criar(db: Session, livro: Livro):
    db.add(livro)
    db.commit()
    db.refresh(livro)
    return livro


def listar(db: Session, titulo: str | None, autor: str | None, area_conhecimento: str | None):
    consulta = db.query(Livro)
    if titulo:
        consulta = consulta.filter(Livro.titulo.ilike(f"%{titulo}%"))
    if autor:
        consulta = consulta.filter(Livro.autor.ilike(f"%{autor}%"))
    if area_conhecimento:
        consulta = consulta.filter(Livro.area_conhecimento.ilike(f"%{area_conhecimento}%"))
    return consulta.all()


def buscar_por_id(db: Session, livro_id: int):
    return db.get(Livro, livro_id)


def buscar_por_titulo_e_autor(db: Session, titulo: str, autor: str):
    return db.query(Livro).filter(Livro.titulo == titulo, Livro.autor == autor).first()


def atualizar(db: Session, livro: Livro, campos: dict):
    for nome, valor in campos.items():
        setattr(livro, nome, valor)
    db.commit()
    db.refresh(livro)
    return livro


def deletar(db: Session, livro: Livro):
    db.delete(livro)
    db.commit()


def contar_total(db: Session):
    return db.query(Livro).count()


def contar_por_area(db: Session):
    return (
        db.query(Livro.area_conhecimento, func.count(Livro.id))
        .group_by(Livro.area_conhecimento)
        .order_by(Livro.area_conhecimento)
        .all()
    )
