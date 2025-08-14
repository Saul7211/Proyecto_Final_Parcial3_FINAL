const createDetalleVentaPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Detalle de Ventas',
        store: Ext.getStore('DetalleVentaStore'),
        itemId: 'DetalleVentaGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID Venta', width: 80, dataIndex: 'id_venta', editor: 'numberfield' },
            { text: 'Número de Línea', width: 120, dataIndex: 'line_number', editor: 'numberfield' },
            { text: 'ID Producto', width: 100, dataIndex: 'id_producto', editor: 'numberfield' },
            { text: 'Cantidad', width: 80, dataIndex: 'cantidad', editor: 'numberfield' },
            { text: 'Precio Unitario', width: 120, dataIndex: 'precio_Unitario', editor: 'numberfield' },
            { text: 'Subtotal', width: 120, dataIndex: 'subtotal' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('DetalleVentaStore');
                    const newRecord = new App.model.DetalleVenta({
                        id_venta: null,
                        line_number: store.getCount() + 1,
                        id_producto: null,
                        cantidad: 0,
                        precio_Unitario: 0,
                        subtotal: 0
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#DetalleVentaGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('DetalleVentaStore');
                    store.sync({
                        success: () => {
                            Ext.Msg.alert('Éxito', 'Los cambios se han guardado correctamente.');
                        },
                        failure: (batch) => {
                            let errorMsg = 'No se pudieron guardar todos los cambios. Detalles:';
                            batch.exceptions.forEach((exception) => {
                                errorMsg += `<br>- ${exception.getError().msg}`;
                            });
                            Ext.Msg.alert('Error', errorMsg);
                            store.rejectChanges(); // Revertir los cambios en caso de error
                        }
                    });
                }
            },
            {
                text: 'delete',
                handler: () => {
                    const grid = Ext.ComponentQuery.query('#DetalleVentaGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirmar Eliminación', `¿Estás seguro de que deseas eliminar ${selectedRecords.length} registro(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('DetalleVentaStore');
                                store.remove(selectedRecords);
                                store.sync({
                                    success: () => {
                                        Ext.Msg.alert('Éxito', 'Registro(s) eliminado(s) correctamente.');
                                    },
                                    failure: () => {
                                        Ext.Msg.alert('Error', 'No se pudo eliminar el registro(s).');
                                        store.rejectChanges(); // Revertir si falla
                                    }
                                });
                            }
                        });
                    } else {
                        Ext.Msg.alert('Información', 'Por favor, selecciona al menos una fila para eliminar.');
                    }
                }
            }
        ]
    });
};

window.createDetalleVentaPanel = createDetalleVentaPanel;