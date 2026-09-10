import { useEffect, useRef, useState } from 'react'
import axios from 'axios'

import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import { InputText } from 'primereact/inputtext'
import { InputNumber } from 'primereact/inputnumber'
import { Toast } from 'primereact/toast'

import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'

import './App.css'

const API_URL = 'http://localhost:8081/productos'

function App() {
  const toast = useRef(null)

  const [productos, setProductos] = useState([])
  const [dialogVisible, setDialogVisible] = useState(false)
  const [modoEditar, setModoEditar] = useState(false)

  const [producto, setProducto] = useState({
    idProducto: null,
    nombreProducto: '',
    categoria: '',
    precio: null,
    stock: null,
    marca: ''
  })

  useEffect(() => {
    cargarProductos()
  }, [])

  const cargarProductos = async () => {
    try {
      const respuesta = await axios.get(API_URL)
      setProductos(respuesta.data)
    } catch (error) {
      console.error(error)

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No fue posible consultar los productos',
        life: 3000
      })
    }
  }

  const abrirNuevoProducto = () => {
    setProducto({
      idProducto: null,
      nombreProducto: '',
      categoria: '',
      precio: null,
      stock: null,
      marca: ''
    })

    setModoEditar(false)
    setDialogVisible(true)
  }

  const abrirEditarProducto = (productoSeleccionado) => {
    setProducto({ ...productoSeleccionado })
    setModoEditar(true)
    setDialogVisible(true)
  }

  const guardarProducto = async () => {
    if (
      !producto.nombreProducto ||
      !producto.categoria ||
      producto.precio === null ||
      producto.stock === null ||
      !producto.marca
    ) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Campos incompletos',
        detail: 'Por favor diligencia todos los campos',
        life: 3000
      })

      return
    }

    try {
      const datosProducto = {
        nombreProducto: producto.nombreProducto,
        categoria: producto.categoria,
        precio: producto.precio,
        stock: producto.stock,
        marca: producto.marca
      }

      if (modoEditar) {
        await axios.put(
          `${API_URL}/${producto.idProducto}`,
          datosProducto
        )

        toast.current?.show({
          severity: 'success',
          summary: 'Producto actualizado',
          detail: 'Los datos fueron modificados correctamente',
          life: 3000
        })
      } else {
        await axios.post(API_URL, datosProducto)

        toast.current?.show({
          severity: 'success',
          summary: 'Producto registrado',
          detail: 'El producto fue agregado correctamente',
          life: 3000
        })
      }

      setDialogVisible(false)
      await cargarProductos()
    } catch (error) {
      console.error(error)

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No fue posible guardar el producto',
        life: 3000
      })
    }
  }

  const eliminarProducto = async (productoSeleccionado) => {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar ${productoSeleccionado.nombreProducto}?`
    )

    if (!confirmar) {
      return
    }

    try {
      await axios.delete(
        `${API_URL}/${productoSeleccionado.idProducto}`
      )

      toast.current?.show({
        severity: 'success',
        summary: 'Producto eliminado',
        detail: 'El producto fue eliminado correctamente',
        life: 3000
      })

      await cargarProductos()
    } catch (error) {
      console.error(error)

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No fue posible eliminar el producto',
        life: 3000
      })
    }
  }

  const accionesTemplate = (rowData) => {
    return (
      <div className="acciones">
        <Button
          icon="pi pi-pencil"
          rounded
          outlined
          severity="info"
          onClick={() => abrirEditarProducto(rowData)}
          tooltip="Editar"
        />

        <Button
          icon="pi pi-trash"
          rounded
          outlined
          severity="danger"
          onClick={() => eliminarProducto(rowData)}
          tooltip="Eliminar"
        />
      </div>
    )
  }

  const precioTemplate = (rowData) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(rowData.precio)
  }

  const dialogFooter = (
    <div>
      <Button
        label="Cancelar"
        icon="pi pi-times"
        outlined
        onClick={() => setDialogVisible(false)}
      />

      <Button
        label={modoEditar ? 'Actualizar' : 'Guardar'}
        icon="pi pi-check"
        onClick={guardarProducto}
      />
    </div>
  )

  return (
    <div className="smartbuy-app">
      <Toast ref={toast} />

      <header className="smartbuy-header">
        <div>
          <h1>🛒 SmartBuy</h1>
          <p>Tu compra inteligente, fácil y rápida</p>
        </div>
      </header>

      <main className="contenido">
        <div className="titulo-seccion">
          <div>
            <h2>Gestión de productos</h2>
            <p>
              Administración del catálogo de productos SmartBuy
            </p>
          </div>

          <Button
            label="Nuevo producto"
            icon="pi pi-plus"
            onClick={abrirNuevoProducto}
          />
        </div>

        <div className="tabla-contenedor">
          <DataTable
            value={productos}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 20]}
            emptyMessage="No hay productos registrados"
            stripedRows
            responsiveLayout="scroll"
          >
            <Column
              field="idProducto"
              header="Código"
              sortable
            />

            <Column
              field="nombreProducto"
              header="Producto"
              sortable
            />

            <Column
              field="categoria"
              header="Categoría"
              sortable
            />

            <Column
              field="marca"
              header="Marca"
            />

            <Column
              field="precio"
              header="Precio"
              body={precioTemplate}
              sortable
            />

            <Column
              field="stock"
              header="Stock"
              sortable
            />

            <Column
              header="Acciones"
              body={accionesTemplate}
            />
          </DataTable>
        </div>
      </main>

      <Dialog
        visible={dialogVisible}
        style={{ width: '500px' }}
        header={
          modoEditar
            ? 'Editar producto'
            : 'Registrar producto'
        }
        modal
        footer={dialogFooter}
        onHide={() => setDialogVisible(false)}
      >
        <div className="formulario-producto">
          <label>Nombre del producto</label>

          <InputText
            value={producto.nombreProducto}
            onChange={(e) =>
              setProducto({
                ...producto,
                nombreProducto: e.target.value
              })
            }
          />

          <label>Categoría</label>

          <InputText
            value={producto.categoria}
            onChange={(e) =>
              setProducto({
                ...producto,
                categoria: e.target.value
              })
            }
          />

          <label>Marca</label>

          <InputText
            value={producto.marca}
            onChange={(e) =>
              setProducto({
                ...producto,
                marca: e.target.value
              })
            }
          />

          <label>Precio</label>

          <InputNumber
            value={producto.precio}
            onValueChange={(e) =>
              setProducto({
                ...producto,
                precio: e.value
              })
            }
            mode="currency"
            currency="COP"
            locale="es-CO"
          />

          <label>Stock</label>

          <InputNumber
            value={producto.stock}
            onValueChange={(e) =>
              setProducto({
                ...producto,
                stock: e.value
              })
            }
            useGrouping={false}
          />
        </div>
      </Dialog>
    </div>
  )
}

export default App
