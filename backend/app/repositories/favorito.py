from sqlalchemy.orm import Session

from app.models.favorito import Favorito


def criar(db: Session, favorito: Favorito):
    db.add(favorito)
    db.commit()
    db.refresh(favorito)
    return favorito


def deletar(db: Session, favorito: Favorito):
    db.delete(favorito)
    db.commit()


def listar_por_usuario(db: Session, usuario_id: int):
    return db.query(Favorito).filter(Favorito.usuario_id == usuario_id).all()


def buscar(db: Session, usuario_id: int, livro_id: int):
    return (
        db.query(Favorito)
        .filter(Favorito.usuario_id == usuario_id, Favorito.livro_id == livro_id)
        .first()
    )
