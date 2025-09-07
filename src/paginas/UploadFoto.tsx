import { useMemo, useRef, useState } from "react";
import { styled } from "styled-components";
import { useNavigate } from "react-router-dom";

/** Tipos auxiliares */
type MimeOk = "image/jpeg" | "image/png" | "image/webp";

interface UploadResponse {
  id: number;
  titulo: string;
  descricao: string;
  favorita: boolean;
  imageUrl: string; // ex.: "/api/fotos/1/imagem"
}

interface UploadState {
  enviando: boolean;
  pct: number; // 0–100
}

/** Estilos */
const Page = styled.div`
  max-width: 880px; margin: 32px auto; background: #0b1e3b; color: #fff;
  border-radius: 16px; padding: 24px; box-shadow: 0 8px 24px rgba(0,0,0,.25);
`;
const Titulo = styled.h1` margin:0 0 12px; font-size:24px; `;
const Sub = styled.p` margin:0 0 20px; opacity:.8; `;
const Grid = styled.div`
  display:grid; gap:24px; grid-template-columns: 1fr 1fr;
  @media (max-width:780px){ grid-template-columns:1fr; }
`;
const Box = styled.div` border:1px solid #264e86; border-radius:12px; padding:16px; background:#071a35; `;
const Drop = styled.label`
  border:2px dashed #2c62a3; border-radius:12px; min-height:220px;
  display:grid; place-items:center; text-align:center; cursor:pointer;
  background: rgba(255,255,255,.03); &:hover{ background: rgba(255,255,255,.06); }
`;
const Hidden = styled.input` display:none; `;
const Campo = styled.div`
  display:grid; gap:8px; margin-bottom:12px;
  input, textarea{
    background:#031a34; border:1px solid #234d83; color:#fff;
    padding:12px 14px; border-radius:10px; outline:none;
  }
  textarea{ min-height:100px; resize:vertical; }
`;
const Actions = styled.div` display:flex; gap:12px; flex-wrap:wrap; margin-top:8px; `;
const Btn = styled.button`
  padding:12px 16px; border:0; border-radius:10px; font-weight:700; cursor:pointer;
  background:#7bd7ff; color:#0b1e3b; &:disabled{ opacity:.6; cursor:not-allowed; }
`;
const Ghost = styled.button`
  padding:12px 16px; border-radius:10px; background:transparent; color:#fff;
  border:1px solid #2c62a3; cursor:pointer;
`;
const Msg = styled.div`
  margin:10px 0; padding:10px 12px; border-radius:10px; font-size:14px;
  &.erro{ background:#3c1020; border:1px solid #ff6b9a; color:#ffd3e1; }
  &.ok{ background:#0c2a18; border:1px solid #49d48d; color:#caffdd; }
`;
const Bar = styled.div<{ $p: number }>`
  height:10px; background:#062040; border-radius:999px; overflow:hidden;
  .fill{ height:100%; width:${p=>p.$p}%; background:#49d48d; transition: width .15s ease; }
`;

/** Constantes */
const MAX_MB = 10;
const TIPOS_OK: MimeOk[] = ["image/jpeg","image/png","image/webp"];
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function UploadFoto() {
  const nav = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState<string>("");
  const [ok, setOk] = useState<string>("");
  const [imageUrlCriada, setImageUrlCriada] = useState<string>("");
  const [up, setUp] = useState<UploadState>({ enviando: false, pct: 0 });

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  const validar = (f?: File | null): string => {
    if (!f) return "Selecione um arquivo.";
    if (!TIPOS_OK.includes(f.type as MimeOk)) return "Tipo inválido. Use JPG/PNG/WEBP.";
    const mb = f.size / (1024 * 1024);
    if (mb > MAX_MB) return `Arquivo muito grande (${mb.toFixed(1)}MB). Máx ${MAX_MB}MB.`;
    return "";
  };

  const onFile = (f?: File | null) => {
    const msg = validar(f);
    setErro(msg);
    if (!msg && f) {
      setFile(f);
      setOk("");
      setImageUrlCriada("");
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => onFile(e.target.files?.[0]);
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    onFile(e.dataTransfer.files?.[0]);
  };
  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => e.preventDefault();

  /** Envio com XHR para barra de progresso (tipado) */
  const enviar = async () => {
    try {
      setErro(""); setOk(""); setUp({ enviando: true, pct: 0 });
      if (!file) throw new Error("Selecione uma imagem antes de enviar.");

      const form = new FormData();
      form.append("file", file);
      form.append("titulo", titulo);
      form.append("descricao", descricao);

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/api/fotos`);
        xhr.upload.onprogress = (ev: ProgressEvent<EventTarget>) => {
          if (ev.lengthComputable) {
            const pct = Math.round((ev.loaded / ev.total) * 100);
            setUp({ enviando: true, pct });
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const json = JSON.parse(xhr.responseText) as UploadResponse;
              setOk("Upload concluído!");
              setImageUrlCriada(
                json?.imageUrl?.startsWith("/api")
                  ? `${API_BASE}${json.imageUrl}`
                  : json?.imageUrl ?? ""
              );
              sessionStorage.setItem("refreshGallery", "1");
              resolve();
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error(`Erro ${xhr.status}: ${xhr.responseText}`));
          }
        };
        xhr.onerror = () => reject(new Error("Falha de rede no upload."));
        xhr.send(form);
      });

      setUp({ enviando: false, pct: 100 });
    } catch (e: any) {
      setErro(e?.message ?? String(e));
      setUp({ enviando: false, pct: 0 });
    }
  };

  const limpar = () => {
    setFile(null); setTitulo(""); setDescricao("");
    setErro(""); setOk(""); setImageUrlCriada("");
    setUp({ enviando: false, pct: 0 });
    inputRef.current?.value && (inputRef.current.value = "");
  };

  return (
    <Page>
      <Titulo>Enviar foto</Titulo>
      <Sub>Arraste uma imagem (JPG/PNG/WEBP) ou clique para selecionar. Máx {MAX_MB}MB.</Sub>

      {erro && <Msg className="erro">{erro}</Msg>}
      {ok && <Msg className="ok">{ok}</Msg>}

      <Grid>
        <Box>
          <Drop htmlFor="file" onDrop={onDrop} onDragOver={onDragOver}>
            <div><strong>Arraste e solte aqui</strong><br/>ou <u>clique para escolher</u></div>
            <Hidden id="file" ref={inputRef} type="file" accept="image/*" onChange={onChange}/>
          </Drop>
        </Box>

        <Box>
          {preview ? <img src={preview} alt="Pré-visualização" /> : <div>Nenhum arquivo selecionado.</div>}
        </Box>
      </Grid>

      <Grid style={{ marginTop: 20 }}>
        <Campo>
          <label htmlFor="titulo">Título</label>
          <input id="titulo" value={titulo} onChange={(e)=>setTitulo(e.target.value)} placeholder="Ex.: Nebulosa de Órion" />
        </Campo>
        <Campo>
          <label htmlFor="descricao">Descrição</label>
          <textarea id="descricao" value={descricao} onChange={(e)=>setDescricao(e.target.value)} placeholder="Observações, lente, autor..." />
        </Campo>
      </Grid>

      <Actions>
        <Btn onClick={enviar} disabled={up.enviando}>Enviar</Btn>
        <Ghost onClick={limpar} disabled={up.enviando}>Limpar</Ghost>
        <Ghost onClick={()=> nav("/")}>Voltar à galeria</Ghost>
      </Actions>

      {(up.enviando || up.pct > 0) && (
        <div style={{ marginTop: 12 }}>
          <Bar $p={up.pct}><div className="fill" /></Bar>
          <small>Progresso: {up.pct}%</small>
        </div>
      )}

      {imageUrlCriada && (
        <div style={{ marginTop: 12 }}>
          <a href={imageUrlCriada} target="_blank" rel="noreferrer">Abrir imagem enviada</a>
        </div>
      )}
    </Page>
  );
}
