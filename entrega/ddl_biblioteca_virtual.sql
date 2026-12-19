-- ReadFlow / Biblioteca Virtual: estrutura do banco de dados (PostgreSQL 16)
-- Gerado com pg_dump --schema-only a partir das tabelas criadas pelo backend (SQLAlchemy).

-- PostgreSQL database dump

-- Dumped from database version 16.2
-- Dumped by pg_dump version 16.2

-- Name: favorito; Type: TABLE; Schema: public; Owner: -

CREATE TABLE public.favorito (
    id integer NOT NULL,
    usuario_id integer NOT NULL,
    livro_id integer NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

-- Name: favorito_id_seq; Type: SEQUENCE; Schema: public; Owner: -

CREATE SEQUENCE public.favorito_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: favorito_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -

ALTER SEQUENCE public.favorito_id_seq OWNED BY public.favorito.id;

-- Name: livro; Type: TABLE; Schema: public; Owner: -

CREATE TABLE public.livro (
    id integer NOT NULL,
    titulo character varying NOT NULL,
    autor character varying NOT NULL,
    area_conhecimento character varying NOT NULL,
    editora character varying NOT NULL,
    ano_publicacao integer NOT NULL,
    arquivo_caminho character varying NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

-- Name: livro_id_seq; Type: SEQUENCE; Schema: public; Owner: -

CREATE SEQUENCE public.livro_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: livro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -

ALTER SEQUENCE public.livro_id_seq OWNED BY public.livro.id;

-- Name: registro_acesso; Type: TABLE; Schema: public; Owner: -

CREATE TABLE public.registro_acesso (
    id integer NOT NULL,
    usuario_id integer NOT NULL,
    livro_id integer NOT NULL,
    tipo character varying NOT NULL,
    data_hora timestamp without time zone DEFAULT now() NOT NULL
);

-- Name: registro_acesso_id_seq; Type: SEQUENCE; Schema: public; Owner: -

CREATE SEQUENCE public.registro_acesso_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: registro_acesso_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -

ALTER SEQUENCE public.registro_acesso_id_seq OWNED BY public.registro_acesso.id;

-- Name: usuario; Type: TABLE; Schema: public; Owner: -

CREATE TABLE public.usuario (
    id integer NOT NULL,
    nome character varying NOT NULL,
    cpf character varying NOT NULL,
    telefone character varying NOT NULL,
    email character varying NOT NULL,
    senha_hash character varying NOT NULL,
    perfil character varying NOT NULL,
    ativo boolean NOT NULL,
    criado_em timestamp without time zone DEFAULT now() NOT NULL
);

-- Name: usuario_id_seq; Type: SEQUENCE; Schema: public; Owner: -

CREATE SEQUENCE public.usuario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: usuario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -

ALTER SEQUENCE public.usuario_id_seq OWNED BY public.usuario.id;

-- Name: favorito id; Type: DEFAULT; Schema: public; Owner: -

ALTER TABLE ONLY public.favorito ALTER COLUMN id SET DEFAULT nextval('public.favorito_id_seq'::regclass);

-- Name: livro id; Type: DEFAULT; Schema: public; Owner: -

ALTER TABLE ONLY public.livro ALTER COLUMN id SET DEFAULT nextval('public.livro_id_seq'::regclass);

-- Name: registro_acesso id; Type: DEFAULT; Schema: public; Owner: -

ALTER TABLE ONLY public.registro_acesso ALTER COLUMN id SET DEFAULT nextval('public.registro_acesso_id_seq'::regclass);

-- Name: usuario id; Type: DEFAULT; Schema: public; Owner: -

ALTER TABLE ONLY public.usuario ALTER COLUMN id SET DEFAULT nextval('public.usuario_id_seq'::regclass);

-- Name: favorito favorito_pkey; Type: CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.favorito
    ADD CONSTRAINT favorito_pkey PRIMARY KEY (id);

-- Name: livro livro_pkey; Type: CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT livro_pkey PRIMARY KEY (id);

-- Name: registro_acesso registro_acesso_pkey; Type: CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.registro_acesso
    ADD CONSTRAINT registro_acesso_pkey PRIMARY KEY (id);

-- Name: usuario usuario_email_key; Type: CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_email_key UNIQUE (email);

-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id);

-- Name: favorito favorito_livro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.favorito
    ADD CONSTRAINT favorito_livro_id_fkey FOREIGN KEY (livro_id) REFERENCES public.livro(id) ON DELETE CASCADE;

-- Name: favorito favorito_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.favorito
    ADD CONSTRAINT favorito_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id) ON DELETE CASCADE;

-- Name: registro_acesso registro_acesso_livro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.registro_acesso
    ADD CONSTRAINT registro_acesso_livro_id_fkey FOREIGN KEY (livro_id) REFERENCES public.livro(id) ON DELETE CASCADE;

-- Name: registro_acesso registro_acesso_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -

ALTER TABLE ONLY public.registro_acesso
    ADD CONSTRAINT registro_acesso_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id) ON DELETE CASCADE;

-- PostgreSQL database dump complete

