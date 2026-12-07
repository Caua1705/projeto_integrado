from datetime import datetime
from io import BytesIO

from fastapi import APIRouter, Depends, Response
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import exigir_perfil
from app.models.usuario import Perfil
from app.repositories import livro as livro_repositorio

router = APIRouter()


@router.get(
    "/relatorios/acervo",
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def relatorio_acervo(db: Session = Depends(get_db)):
    total = livro_repositorio.contar_total(db)
    areas = livro_repositorio.contar_por_area(db)

    linhas = [["Área de conhecimento", "Total de livros"]]
    for area, quantidade in areas:
        linhas.append([area, quantidade])

    estilos = getSampleStyleSheet()
    buffer = BytesIO()
    documento = SimpleDocTemplate(buffer, pagesize=A4)
    documento.build([
        Paragraph("Relatório do Acervo", estilos["Title"]),
        Paragraph(f"Data: {datetime.now().strftime('%d/%m/%Y %H:%M')}", estilos["Normal"]),
        Paragraph(f"Total de livros: {total}", estilos["Normal"]),
        Spacer(1, 12),
        Table(linhas, style=[("GRID", (0, 0), (-1, -1), 0.5, colors.grey)]),
    ])

    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="relatorio_acervo.pdf"'},
    )
