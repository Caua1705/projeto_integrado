from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencias import exigir_perfil, usuario_logado
from app.models.usuario import Perfil, Usuario
from app.repositories import usuario as usuario_repositorio
from app.schemas.usuario import (
    DesativarConta,
    EsqueciSenhaEntrada,
    LoginEntrada,
    RedefinirSenhaEntrada,
    TokenResposta,
    UsuarioAtualizar,
    UsuarioCriar,
    UsuarioResposta,
)
from app.seguranca import (
    conferir_senha,
    criar_token,
    criar_token_recuperacao,
    gerar_hash,
    ler_token_recuperacao,
)

router = APIRouter()


@router.post("/auth/registrar", response_model=UsuarioResposta)
def registrar(dados: UsuarioCriar, db: Session = Depends(get_db)):
    if usuario_repositorio.buscar_por_email(db, dados.email):
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    usuario = Usuario(
        nome=dados.nome,
        cpf=dados.cpf,
        telefone=dados.telefone,
        email=dados.email,
        senha_hash=gerar_hash(dados.senha),
    )
    return usuario_repositorio.criar(db, usuario)


@router.post("/auth/login", response_model=TokenResposta)
def login(dados: LoginEntrada, db: Session = Depends(get_db)):
    usuario = usuario_repositorio.buscar_por_email(db, dados.email)
    if not usuario or not conferir_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="Email ou senha inválidos")
    return {"access_token": criar_token(usuario.id)}


@router.post("/auth/esqueci-senha")
def esqueci_senha(dados: EsqueciSenhaEntrada, db: Session = Depends(get_db)):
    usuario = usuario_repositorio.buscar_por_email(db, dados.email)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return {"token_recuperacao": criar_token_recuperacao(usuario.id)}


@router.post("/auth/redefinir-senha")
def redefinir_senha(dados: RedefinirSenhaEntrada, db: Session = Depends(get_db)):
    usuario_id = ler_token_recuperacao(dados.token)
    if usuario_id is None:
        raise HTTPException(status_code=400, detail="Token inválido ou expirado")
    usuario = usuario_repositorio.buscar_por_id(db, usuario_id)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    usuario_repositorio.atualizar(db, usuario, {"senha_hash": gerar_hash(dados.senha_nova)})
    return {"detail": "Senha redefinida com sucesso"}


@router.get("/usuarios/eu", response_model=UsuarioResposta)
def usuario_atual(usuario: Usuario = Depends(usuario_logado)):
    return usuario


@router.get(
    "/usuarios",
    response_model=list[UsuarioResposta],
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def listar_usuarios(db: Session = Depends(get_db)):
    return usuario_repositorio.listar(db)


@router.put("/usuarios/eu", response_model=UsuarioResposta)
def atualizar_usuario_atual(
    dados: UsuarioAtualizar,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    if dados.email and dados.email != usuario.email:
        if usuario_repositorio.buscar_por_email(db, dados.email):
            raise HTTPException(status_code=400, detail="Email já cadastrado")
    return usuario_repositorio.atualizar(db, usuario, dados.model_dump(exclude_unset=True))


@router.post("/usuarios/eu/desativar", response_model=UsuarioResposta)
def desativar_conta(
    dados: DesativarConta,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    if not conferir_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="Senha inválida")
    return usuario_repositorio.atualizar(db, usuario, {"ativo": False})


@router.get(
    "/usuarios/pesquisar",
    response_model=list[UsuarioResposta],
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def pesquisar_usuarios(texto: str, db: Session = Depends(get_db)):
    return usuario_repositorio.pesquisar(db, texto)


@router.delete(
    "/usuarios/{id}",
    status_code=204,
    dependencies=[Depends(exigir_perfil([Perfil.ADMINISTRADOR]))],
)
def deletar_usuario(id: int, db: Session = Depends(get_db)):
    usuario = usuario_repositorio.buscar_por_id(db, id)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    usuario_repositorio.deletar(db, usuario)
