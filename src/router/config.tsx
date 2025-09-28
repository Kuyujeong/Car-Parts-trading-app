
import { RouteObject } from 'react-router-dom';
import Home from '../pages/home/page';
import Invoice from '../pages/invoice/page';
import NotFound from '../pages/NotFound';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/invoice',
    element: <Invoice />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
