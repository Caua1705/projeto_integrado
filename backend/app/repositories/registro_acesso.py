from sqlalchemy.orm import Session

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
