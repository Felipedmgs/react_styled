import { styled } from "styled-components"
import EstilosGlobais from "./componentes/EstilosGlobais"
import Cabecalho from "./componentes/Cabecalho"
import BarraLateral from "./componentes/BarraLateral"
import Banner from "./componentes/Banner"
import bannerBackground from './assets/banner.png'
import Galeria from "./componentes/Galeria"

import ModalZoom from "./componentes/ModalZoom"
import Rodape from "./componentes/Rodape";
import { useEffect, useState } from "react";

import { Routes, Route, Link } from "react-router-dom";
import UploadFoto from "./paginas/UploadFoto"; // .tsx é importável normalmente




const FundoGradiente = styled.div`
  background: linear-gradient(174.61deg, #041833 4.16%, #04244F 48%, #154580 96.76%);
  width: 100%;
  min-height: 100vh;
`

const AppContainer = styled.div`
width: 1440px;
margin: 0 auto;
max-width: 100%;
display: flex;            /* novo */
flex-direction: column;   /* novo */
min-height: 100vh;        /* novo: garante altura mínima para empurrar o rodapé p/ baixo */
`

const MainContainer = styled.main`
  display: flex;
  gap: 24px;
  flex: 1 0 auto;           /* novo: ocupa o espaço disponível entre header e footer */
`

const ConteudoGaleira = styled.section`
display: flex;
flex-direction: column;
flex-grow: 1;
`

const  App = () => {
  //const [fotosDaGaleria, setFotosDaGaleria] = useState(fotos)
  const [fotosDaGaleria, setFotosDaGaleria] = useState([])
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState(null)

  const [fotoSelecionada, setFotoSelecionada] = useState(null)
 


  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        setLoading(true);
        setErro(null);
        const r = await fetch('/api/fotos?page=1&limit=30');
        //const r = await fetch('http://localhost:3001/api/fotos?page=1&limit=30');
        

        if (!r.ok) throw new Error('Falha ao carregar fotos');
        const { data } = await r.json();
        if (!cancelado) setFotosDaGaleria(data); // cada item já vem com imageUrl do backend
      } catch (e) {
        if (!cancelado) setErro(e.message);
      } finally {
        if (!cancelado) setLoading(false);
      }
    })();
    return () => { cancelado = true; };
  }, []);

  //aqui eu faço alternar o estado da foto dentro do modal
const aoAlternarFavorito = async (foto) => {
  // UI otimista
  setFotosDaGaleria(prev =>
    prev.map(i => i.id === foto.id ? { ...i, favorita: !i.favorita } : i)
  );
  if (fotoSelecionada?.id === foto.id) {
    setFotoSelecionada(prev => prev ? { ...prev, favorita: !prev.favorita } : prev);
  }

  try {
    const r = await fetch(`/api/fotos/${foto.id}/favorito`, { method: 'PUT' });
    //const r = await fetch(`http://localhost:3001/api/fotos/${foto.id}/favorito`, { method: 'PUT' });

    if (!r.ok) throw new Error('Falha ao alternar favorito');
    const atualizado = await r.json();

    // Reconciliar com resposta do back
    setFotosDaGaleria(prev =>
      prev.map(i => i.id === atualizado.id ? atualizado : i)
    );
    if (fotoSelecionada?.id === atualizado.id) setFotoSelecionada(atualizado);
  } catch (e) {
    // rollback em caso de erro
    setFotosDaGaleria(prev =>
      prev.map(i => i.id === foto.id ? { ...i, favorita: !i.favorita } : i)
    );
    if (fotoSelecionada?.id === foto.id) {
      setFotoSelecionada(prev => prev ? { ...prev, favorita: !prev.favorita } : prev);
    }
    alert('Não foi possível alternar favorito agora.');
  }
};

  return (
    <>
    <FundoGradiente>
      <EstilosGlobais />
      <AppContainer>
        <Cabecalho />
          <MainContainer>
          <BarraLateral />
          <ConteudoGaleira>  
            {/* Ação rápida para ir à página de upload */}
              <div style={{ display: "flex", justifyContent: "flex-end", margin: "8px 0" }}>
                <Link to="/upload" style={{ color: "#7bd7ff", fontWeight: 700 }}>
                  + Enviar foto
                </Link>
              </div>          
            <Routes>
                {/* HOME (galeria) */}
                <Route
                  path="/"
                  element={
                    <>
                      <Banner
                        texto="A galeria mais completa de fotos do espaço!"
                        backgroundImage={bannerBackground}
                      />
                      {erro && <p style={{ color: "salmon" }}>Erro: {erro}</p>}
                      {loading && <p>Carregando fotos…</p>}
                      {!loading && !erro && (
                        <Galeria
                          fotos={Array.isArray(fotosDaGaleria) ? fotosDaGaleria : []}
                          aoFotoSelecionada={(f) => setFotoSelecionada(f)}
                          aoAlternarFavorito={aoAlternarFavorito}
                        />
                      )}
                    </>
                  }
                />

                {/* PÁGINA DE UPLOAD */}
                <Route path="/upload" element={<UploadFoto />} />
              </Routes>
          </ConteudoGaleira>
        </MainContainer>

        <Rodape
                  appName="SpaceGallery"
                  version="1.0.0"
                  links={[
                    { label: "Início", href: "#" },
                    { label: "Favoritas", href: "#favoritas" },
                    { label: "Sobre", href: "#sobre" },
                    { label: "Contato", href: "#contato" },
                  ]}
                  socials={[
                    // troque pelos seus perfis
                    { label: "GitHub", href: "https://github.com/Felipedmgs", icon: <span>🐙</span> },
                    { label: "LinkedIn", href: "https://www.linkedin.com/in/...", icon: <span>💼</span> },
                    { label: "Instagram", href: "https://instagram.com/...", icon: <span>📸</span> },
                  ]}
                  // opcional: controle externo
                  onBackToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
      </AppContainer>  
      <ModalZoom 
        foto={fotoSelecionada}
        aoFechar={() => setFotoSelecionada(null)}
        aoAlternarFavorito={aoAlternarFavorito}
      />

      

    </FundoGradiente>

    </>
  )
}

export default App
