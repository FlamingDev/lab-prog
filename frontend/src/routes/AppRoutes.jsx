import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PaginaLogin } from '@/modules/autenticacao/pages/PaginaLogin/PaginaLogin';
import { PaginaCardapio } from '@/modules/cardapio/pages/PaginaCardapio/PaginaCardapio';
import { PaginaEstoque } from '@/modules/estoque/pages/PaginaEstoque/PaginaEstoque';
import { LayoutPainelRestaurante } from '@/modules/restaurante/components/LayoutPainelRestaurante/LayoutPainelRestaurante';
import { PaginaEditarRestaurante } from '@/modules/restaurante/pages/PaginaEditarRestaurante/PaginaEditarRestaurante';
import { PaginaHorariosFuncionamento } from '@/modules/restaurante/pages/PaginaHorariosFuncionamento/PaginaHorariosFuncionamento';
import { PaginaNovoRestaurante } from '@/modules/restaurante/pages/PaginaNovoRestaurante/PaginaNovoRestaurante';
import { PaginaRestaurantes } from '@/modules/restaurante/pages/PaginaRestaurantes/PaginaRestaurantes';
import { RotaPrivada } from './RotaPrivada';
import { RotaPublica } from './RotaPublica';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas públicas (acessíveis apenas para quem AINDA NÃO se autenticou) */}
        <Route element={<RotaPublica />}>
          <Route path="/login" element={<PaginaLogin />} />
        </Route>

        {/* Rotas privadas (exigem autenticação; se não estiver logado, redireciona para /login) */}
        <Route element={<RotaPrivada />}>
          <Route path="/" element={<PaginaRestaurantes />} />
          <Route path="/restaurantes" element={<PaginaRestaurantes />} />
          <Route path="/restaurantes/novo" element={<PaginaNovoRestaurante />} />
          <Route
            path="/restaurantes/:restauranteId/editar"
            element={<PaginaEditarRestaurante />}
          />

          {/* Moldura única do painel administrativo do restaurante (Sidebar + Topbar + busca única do restaurante) */}
          <Route
            path="/restaurantes/:restauranteId"
            element={<LayoutPainelRestaurante />}
          >
            <Route index element={<PaginaEstoque />} />
            <Route path="estoque" element={<PaginaEstoque />} />
            <Route path="cardapio" element={<PaginaCardapio />} />
            <Route path="horarios" element={<PaginaHorariosFuncionamento />} />
          </Route>

          {/* Rotas legadas sem restauranteId (usam o primeiro restaurante do usuário via LayoutPainelRestaurante) */}
          <Route element={<LayoutPainelRestaurante />}>
            <Route path="/estoque" element={<PaginaEstoque />} />
            <Route path="/cardapio" element={<PaginaCardapio />} />
          </Route>
        </Route>

        {/* Qualquer rota desconhecida redireciona para a raiz */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
