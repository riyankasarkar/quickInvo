import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import Login from './Component/login/Login';
import ForgotPassword from './Component/login/ForgotPassword';
import  Register  from './Component/register/Register';
import { Dashboard } from './Component/dashboard/Dashboard';
import  Home  from './Component/dashboard/Home';

import { NewInvoices } from './Component/dashboard/NewInvoices';
import { Settings } from './Component/dashboard/Settings';
import  InvoiceDetail from './Component/dashboard/InvoiceDetail';
import Invoices from './Component/dashboard/Invoices';



function App() {
  const myrouter = createBrowserRouter ([
    {path:'/',Component:Login},
    {path:'login',Component:Login},
    {path:'forgot-password',Component:ForgotPassword},
    {path:'register',Component:Register},
    
    {path:'dashboard',Component:Dashboard,children:[
      {path:'',Component:Home},
      {path:'home',Component:Home},
      {path:'invoices',Component:Invoices},
      {path:'newinvoices',Component:NewInvoices},
      {path:'settings',Component:Settings},
      { path:'invoice-detail/:id', Component:InvoiceDetail }

    ]}
  ])
  return (
    <div>
      <RouterProvider router={myrouter}></RouterProvider>
    </div>
  );
}

export default App;
