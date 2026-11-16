from sqlalchemy.orm import Session

from app.models.livro import Livro


def criar(db: Session, livro: Livro):
    db.add(livro)
    db.commit()
    db.refresh(livro)
    return livro


def listar(db: Session):
    return db.query(Livro).all()


def buscar_por_id(db: Session, livro_id: int):
    return db.get(Livro, livro_id)


def buscar_por_titulo_e_autor(db: Session, titulo: str, autor: str):
    return db.query(Livro).filter(Livro.titulo == titulo, Livro.autor == autor).first()
