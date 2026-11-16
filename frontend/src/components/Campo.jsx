import { useId } from "react";

// Campo de formulário com rótulo. Com "opcoes", vira um <select>.
export default function Campo({ rotulo, opcoes, dica, largo = false, ...props }) {
  const id = useId();
  return (
    <div className={`app-field${largo ? " app-field-wide" : ""}`}>
      <label htmlFor={id}>{rotulo}</label>
      {opcoes ? (
        <select id={id} {...props}>
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} {...props} />
      )}
      {dica && <small>{dica}</small>}
    </div>
  );
}
