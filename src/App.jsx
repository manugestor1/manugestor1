import React, { useMemo, useRef, useState } from "react";

const STORAGE_KEY = "ibpaz_manutencao_profissional_v1";

const STATUS = ["Pendente", "Em andamento", "Programado", "Concluído"];
const PRIORIDADES = ["Urgente", "Alta", "Média", "Baixa"];
const SETORES = ["Templo Principal", "Salas de aula", "Cozinha", "Banheiros", "Pátio", "Estacionamento", "Área externa", "A definir"];
const TIPOS = ["Elétrica", "Hidráulica", "Predial", "Preventiva", "Segurança", "Refrigeração"];

const DEMANDAS_INICIAIS = [
  {
    id: 1,
    codigo: "OS-001",
    titulo: "Verificar vazamento no banheiro masculino",
    setor: "Banheiros",
    tipo: "Hidráulica",
    prioridade: "Urgente",
    status: "Pendente",
    triagem: "Aguardando triagem",
    responsavel: "Aguardando definição",
    vencimento: "",
    solicitante: "Zeladoria",
    whatsapp: "31999999999",
    observacao: "Vazamento próximo à pia.",
    criadoEm: new Date().toISOString(),
    mensagemWhatsApp: ""
  },
  {
    id: 2,
    codigo: "OS-002",
    titulo: "Trocar lâmpadas queimadas no templo principal",
    setor: "Templo Principal",
    tipo: "Elétrica",
    prioridade: "Alta",
    status: "Programado",
    triagem: "Aprovada",
    responsavel: "Equipe Elétrica",
    vencimento: "2026-05-10",
    solicitante: "Secretaria IBPAZ",
    whatsapp: "31988888888",
    observacao: "Trocar antes do culto.",
    criadoEm: new Date().toISOString(),
    mensagemWhatsApp: ""
  }
];

function carregarDemandas() {
  try {
    const salvas = localStorage.getItem(STORAGE_KEY);
    return salvas ? JSON.parse(salvas) : DEMANDAS_INICIAIS;
  } catch {
    return DEMANDAS_INICIAIS;
  }
}

function salvarDemandas(demandas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demandas));
}

function limparTelefone(valor) {
  return String(valor || "").replace(/\D/g, "");
}

function formatarData(data) {
  if (!data) return "data a definir";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function getModo() {
  const params = new URLSearchParams(window.location.search);
  return params.get("modo") === "solicitante" ? "solicitante" : "admin";
}

function getLinkSolicitante() {
  return `${window.location.origin}${window.location.pathname}?modo=solicitante`;
}

function gerarCodigo(demandas) {
  const total = demandas.length + 1;
  return `OS-${String(total).padStart(3, "0")}`;
}

function gerarMensagemWhatsApp(os) {
  return `Olá, ${os.solicitante}! Sua ordem de serviço ${os.codigo} foi analisada pela administração da IBPAZ.\n\nDemanda: ${os.titulo}\nSetor: ${os.setor}\nTipo: ${os.tipo}\nPrioridade: ${os.prioridade}\nData da manutenção: ${formatarData(os.vencimento)}\nResponsável: ${os.responsavel}\n\nPor favor, acompanhe a equipe no dia informado.`;
}

function gerarLinkWhatsApp(os) {
  const telefone = limparTelefone(os.whatsapp);
  const numero = telefone.startsWith("55") ? telefone : `55${telefone}`;
  const texto = os.mensagemWhatsApp || gerarMensagemWhatsApp(os);
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

function criarDemandaSolicitante(form, demandas) {
  return {
    id: Date.now(),
    codigo: gerarCodigo(demandas),
    titulo: form.titulo.trim(),
    setor: form.setor,
    tipo: form.tipo,
    prioridade: "Média",
    status: "Pendente",
    triagem: "Aguardando triagem",
    responsavel: "Aguardando definição",
    vencimento: "",
    solicitante: form.solicitante.trim(),
    whatsapp: limparTelefone(form.whatsapp),
    observacao: form.observacao.trim(),
    criadoEm: new Date().toISOString(),
    mensagemWhatsApp: ""
  };
}

function validarFormulario(form) {
  const erros = [];
  if (!form.solicitante.trim()) erros.push("Informe o nome do solicitante.");
  if (limparTelefone(form.whatsapp).length < 10) erros.push("Informe um WhatsApp válido com DDD.");
  if (!form.titulo.trim()) erros.push("Informe a demanda.");
  if (!form.setor) erros.push("Selecione o setor.");
  if (!form.tipo) erros.push("Selecione o tipo.");
  return erros;
}

function Badge({ children, type }) {
  return <span className={`badge ${type || ""}`}>{children}</span>;
}

function Card({ children, className = "" }) {
  return <div className={`card ${className}`}>{children}</div>;
}

function Select({ value, onChange, children }) {
  return <select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>;
}

function SolicitanteForm({ onSubmit }) {
  const [form, setForm] = useState({
    solicitante: "",
    whatsapp: "",
    titulo: "",
    setor: "Templo Principal",
    tipo: "Predial",
    observacao: ""
  });
  const [erros, setErros] = useState([]);
  const [ok, setOk] = useState("");

  function alterar(campo, valor) {
    setForm({ ...form, [campo]: valor });
  }

  function enviar(e) {
    e.preventDefault();
    const validacao = validarFormulario(form);
    setErros(validacao);
    setOk("");
    if (validacao.length) return;
    const codigo = onSubmit(form);
    setForm({ solicitante: "", whatsapp: "", titulo: "", setor: "Templo Principal", tipo: "Predial", observacao: "" });
    setOk(`Ordem ${codigo} enviada para a administração.`);
  }

  return (
    <Card className="form-card">
      <div className="section-title">
        <span>🙋</span>
        <div>
          <h2>Abrir ordem de serviço</h2>
          <p>Preencha a demanda para análise do administrador.</p>
        </div>
      </div>

      <form onSubmit={enviar} className="form-grid">
        <label>Nome do solicitante
          <input value={form.solicitante} onChange={(e) => alterar("solicitante", e.target.value)} placeholder="Ex.: João da Zeladoria" />
        </label>

        <label>WhatsApp com DDD
          <input value={form.whatsapp} onChange={(e) => alterar("whatsapp", e.target.value)} placeholder="Ex.: 31999999999" />
        </label>

        <label className="full">Demanda
          <input value={form.titulo} onChange={(e) => alterar("titulo", e.target.value)} placeholder="Ex.: Trocar tomada da sala 2" />
        </label>

        <label>Setor
          <Select value={form.setor} onChange={(v) => alterar("setor", v)}>
            {SETORES.filter(s => s !== "A definir").map(s => <option key={s}>{s}</option>)}
          </Select>
        </label>

        <label>Tipo
          <Select value={form.tipo} onChange={(v) => alterar("tipo", v)}>
            {TIPOS.map(t => <option key={t}>{t}</option>)}
          </Select>
        </label>

        <label className="full">Observação
          <textarea value={form.observacao} onChange={(e) => alterar("observacao", e.target.value)} placeholder="Descreva o problema, local e urgência." />
        </label>

        {erros.length > 0 && <div className="alert error full">{erros.map(e => <p key={e}>• {e}</p>)}</div>}
        {ok && <div className="alert success full">{ok}</div>}

        <button className="primary full">📤 Enviar para o administrador</button>
      </form>
    </Card>
  );
}

function PainelMetricas({ demandas }) {
  const m = useMemo(() => ({
    total: demandas.length,
    triagem: demandas.filter(d => d.triagem === "Aguardando triagem").length,
    programadas: demandas.filter(d => d.status === "Programado").length,
    concluidas: demandas.filter(d => d.status === "Concluído").length,
    urgentes: demandas.filter(d => d.prioridade === "Urgente").length
  }), [demandas]);

  return (
    <div className="metrics">
      <Card><p>Total</p><strong>{m.total}</strong></Card>
      <Card><p>Triagem</p><strong>{m.triagem}</strong></Card>
      <Card><p>Programadas</p><strong>{m.programadas}</strong></Card>
      <Card><p>Concluídas</p><strong>{m.concluidas}</strong></Card>
      <Card><p>Urgentes</p><strong>{m.urgentes}</strong></Card>
    </div>
  );
}

function Triagem({ demandas, onAprovar }) {
  const fila = demandas.filter(d => d.triagem === "Aguardando triagem");
  return (
    <Card>
      <div className="section-title">
        <span>🛡️</span>
        <div>
          <h2>Fila de triagem</h2>
          <p>Defina responsável, prioridade e data da manutenção.</p>
        </div>
      </div>

      {fila.length === 0 && <div className="empty">Nenhuma ordem aguardando triagem.</div>}

      <div className="triagem-list">
        {fila.map(os => <TriagemItem key={os.id} os={os} onAprovar={onAprovar} />)}
      </div>
    </Card>
  );
}

function TriagemItem({ os, onAprovar }) {
  const [dados, setDados] = useState({
    setor: os.setor,
    tipo: os.tipo,
    prioridade: os.prioridade,
    responsavel: "",
    vencimento: ""
  });

  function alterar(campo, valor) {
    setDados({ ...dados, [campo]: valor });
  }

  return (
    <div className="triagem-item">
      <div className="triagem-head">
        <div>
          <Badge type="purple">{os.triagem}</Badge>
          <h3>{os.codigo} — {os.titulo}</h3>
          <p><b>Solicitante:</b> {os.solicitante} • {os.whatsapp}</p>
          <p>{os.observacao}</p>
        </div>
      </div>

      <div className="triagem-fields">
        <label>Setor
          <Select value={dados.setor} onChange={(v) => alterar("setor", v)}>
            {SETORES.filter(s => s !== "A definir").map(s => <option key={s}>{s}</option>)}
          </Select>
        </label>

        <label>Tipo
          <Select value={dados.tipo} onChange={(v) => alterar("tipo", v)}>
            {TIPOS.map(t => <option key={t}>{t}</option>)}
          </Select>
        </label>

        <label>Prioridade
          <Select value={dados.prioridade} onChange={(v) => alterar("prioridade", v)}>
            {PRIORIDADES.map(p => <option key={p}>{p}</option>)}
          </Select>
        </label>

        <label>Responsável
          <input value={dados.responsavel} onChange={(e) => alterar("responsavel", e.target.value)} placeholder="Equipe responsável" />
        </label>

        <label>Data
          <input type="date" value={dados.vencimento} onChange={(e) => alterar("vencimento", e.target.value)} />
        </label>
      </div>

      <button className="primary" disabled={!dados.responsavel || !dados.vencimento} onClick={() => onAprovar(os.id, dados)}>
        ✅ Aprovar e gerar WhatsApp
      </button>
    </div>
  );
}

function TabelaAdmin({ demandas, setDemandas }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("Todas");

  const filtradas = demandas.filter(d => {
    const texto = `${d.codigo} ${d.titulo} ${d.solicitante} ${d.setor} ${d.tipo} ${d.status} ${d.triagem}`.toLowerCase();
    const matchBusca = texto.includes(busca.toLowerCase());
    const matchFiltro = filtro === "Todas" || d.triagem === filtro || d.status === filtro;
    return matchBusca && matchFiltro;
  });

  function atualizar(id, campo, valor) {
    setDemandas(demandas.map(d => d.id === id ? { ...d, [campo]: valor } : d));
  }

  function remover(id) {
    if (!confirm("Deseja remover esta ordem?")) return;
    setDemandas(demandas.filter(d => d.id !== id));
  }

  return (
    <Card>
      <div className="toolbar">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar OS, solicitante, setor..." />
        <Select value={filtro} onChange={setFiltro}>
          <option>Todas</option>
          <option>Aguardando triagem</option>
          <option>Aprovada</option>
          {STATUS.map(s => <option key={s}>{s}</option>)}
        </Select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>OS</th>
              <th>Demanda</th>
              <th>Solicitante</th>
              <th>Setor</th>
              <th>Prioridade</th>
              <th>Status</th>
              <th>Triagem</th>
              <th>Data</th>
              <th>WhatsApp</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map(os => (
              <tr key={os.id}>
                <td><b>{os.codigo}</b></td>
                <td>{os.titulo}<small>{os.observacao}</small></td>
                <td>{os.solicitante}<small>{os.whatsapp}</small></td>
                <td>{os.setor}</td>
                <td><Badge type={os.prioridade.toLowerCase()}>{os.prioridade}</Badge></td>
                <td>
                  <Select value={os.status} onChange={(v) => atualizar(os.id, "status", v)}>
                    {STATUS.map(s => <option key={s}>{s}</option>)}
                  </Select>
                </td>
                <td><Badge type="purple">{os.triagem}</Badge></td>
                <td>{os.vencimento ? formatarData(os.vencimento) : "A definir"}</td>
                <td>
                  {os.triagem === "Aprovada" && os.whatsapp ? (
                    <a className="whatsapp" href={gerarLinkWhatsApp(os)} target="_blank">Enviar</a>
                  ) : (
                    <small>Aguardando</small>
                  )}
                </td>
                <td><button className="danger" onClick={() => remover(os.id)}>Remover</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function Admin() {
  const [demandas, setDemandasState] = useState(carregarDemandas);
  const linkRef = useRef(null);
  const [copiado, setCopiado] = useState("");

  function setDemandas(novas) {
    setDemandasState(novas);
    salvarDemandas(novas);
  }

  function novaOS(form) {
    const os = criarDemandaSolicitante(form, demandas);
    setDemandas([os, ...demandas]);
    return os.codigo;
  }

  function aprovar(id, dados) {
    const novas = demandas.map(os => {
      if (os.id !== id) return os;
      const atualizado = {
        ...os,
        ...dados,
        status: "Programado",
        triagem: "Aprovada"
      };
      return { ...atualizado, mensagemWhatsApp: gerarMensagemWhatsApp(atualizado) };
    });
    setDemandas(novas);
  }

  async function copiarLink() {
    const link = getLinkSolicitante();
    try {
      await navigator.clipboard.writeText(link);
      setCopiado("Link copiado!");
    } catch {
      linkRef.current?.select();
      setCopiado("Copie manualmente com Ctrl+C.");
    }
  }

  return (
    <>
      <Header subtitulo="Painel administrativo com triagem, programação e WhatsApp." />
      <main className="container">
        <Card className="link-card">
          <h2>🔗 Link do solicitante</h2>
          <p>Envie este link para quem precisa abrir uma ordem de serviço:</p>
          <div className="copy-row">
            <input ref={linkRef} readOnly value={getLinkSolicitante()} />
            <button className="primary" onClick={copiarLink}>Copiar</button>
          </div>
          {copiado && <p className="copy-msg">{copiado}</p>}
        </Card>

        <PainelMetricas demandas={demandas} />

        <div className="grid-2">
          <SolicitanteForm onSubmit={novaOS} />
          <Triagem demandas={demandas} onAprovar={aprovar} />
        </div>

        <TabelaAdmin demandas={demandas} setDemandas={setDemandas} />
      </main>
    </>
  );
}

function Header({ subtitulo }) {
  return (
    <header>
      <div className="container header-inner">
        <div>
          <div className="tag">🔧 Manutenção IBPAZ</div>
          <h1>Gestão de Manutenção</h1>
          <p>{subtitulo}</p>
        </div>
      </div>
    </header>
  );
}

function Solicitante() {
  const [demandas, setDemandasState] = useState(carregarDemandas);

  function setDemandas(novas) {
    setDemandasState(novas);
    salvarDemandas(novas);
  }

  function novaOS(form) {
    const os = criarDemandaSolicitante(form, demandas);
    setDemandas([os, ...demandas]);
    return os.codigo;
  }

  return (
    <>
      <Header subtitulo="Abra sua ordem de serviço para análise da administração." />
      <main className="container solicitante-page">
        <SolicitanteForm onSubmit={novaOS} />
      </main>
    </>
  );
}

export default function App() {
  return getModo() === "solicitante" ? <Solicitante /> : <Admin />;
}
