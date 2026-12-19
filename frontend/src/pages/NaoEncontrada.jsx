import { useEffect } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { montarTitulo } from "../utils/titulos";
import "../style/session.css";

// Endereço que não existe no site.
export default function NaoEncontrada() {
  const { status } = useAuth();
  const logado = status === "authenticated";

  useEffect(() => {
    document.title = montarTitulo("Página não encontrada");
  }, [status]);

  return (
    <AuthLayout>
      <section className="login-card session-status">
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter sido digitado errado ou a página não existe mais.</p>
        <Link to={logado ? "/biblioteca" : "/"} className="login-submit">
          {logado ? "Ir para a minha biblioteca" : "Ir para a página inicial"}
        </Link>
      </section>
    </AuthLayout>
  );
}
