import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PaginaLogin } from '@/modules/autenticacao/pages/PaginaLogin/PaginaLogin';
import { PaginaCategorias } from '@/modules/cardapio/pages/PaginaCategorias/PaginaCategorias';
import { PaginaEstoque } from '@/modules/estoque/pages/PaginaEstoque/PaginaEstoque';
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
          <Route
            path="/restaurantes/:restauranteId/horarios"
            element={<PaginaHorariosFuncionamento />}
          />
          <Route
            path="/restaurantes/:restauranteId"
            element={<PaginaEstoque />}
          />
          <Route
            path="/restaurantes/:restauranteId/estoque"
            element={<PaginaEstoque />}
          />
          <Route
            path="/restaurantes/:restauranteId/categorias"
            element={<PaginaCategorias />}
          />
          <Route path="/estoque" element={<PaginaEstoque />} />
          <Route path="/categorias" element={<PaginaCategorias />} />
        </Route>

        {/* Qualquer rota desconhecida redireciona para a raiz */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
