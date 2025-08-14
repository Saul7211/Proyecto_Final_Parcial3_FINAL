const createProductoPanel = () => {

    // Define el modelo para la entidad Producto.
    Ext.define('App.model.Producto', {
        extend: 'Ext.data.Model',
        fields: [
            { name: 'id',            type: 'int' },
            { name: 'nombre',        type: 'string' },
            { name: 'descripcion',   type: 'string' },
            { name: 'precioUnitario', type: 'float' },
            { name: 'stock',           type: 'int' },
            { name: 'idCategoria',   type: 'int' }
        ]
    });

    // Crea o recupera el store para la entidad Producto.
    const productoStore = Ext.getStore('productoStore') || Ext.create('Ext.data.Store', {
        storeId : 'productoStore',
        model   : 'App.model.Producto',
        proxy   : {
            type : 'rest',
            url  : 'api/producto.php',
            reader : { type:'json', rootProperty:'' },
            writer : { type:'json', rootProperty:'', writeAllFields:true },
            appendId: false
        },
        autoLoad : true,
        autoSync : false
    });

    // Retorna el panel de grid para la interfaz de usuario.
    return Ext.create('Ext.grid.Panel', {
        title   : 'Productos',
        itemId  : 'productosPanel',
        store   : productoStore,
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns : [
            { text: 'ID',            dataIndex: 'id', width: 50 },
            { text: 'Nombre',        dataIndex: 'nombre', flex: 2, editor: 'textfield' },
            { text: 'Descripción',     dataIndex: 'descripcion', flex: 3, editor: 'textfield' },
            { text: 'Precio Unitario', dataIndex: 'precioUnitario', flex: 1, editor: 'numberfield' },
            { text: 'Stock',           dataIndex: 'stock', flex: 1, editor: 'numberfield' },
            { text: 'ID Categoría',    dataIndex: 'idCategoria', flex: 1, editor: 'numberfield' }
        ],
        tbar : [
            {
                text: 'Add',
                handler: () => {
                    const newRecord = new App.model.Producto({
                        id: null,
                        nombre: '',
                        descripcion: '',
                        precioUnitario: 0.0,
                        stock: 0,
                        idCategoria: null
                    });
                    productoStore.insert(0, newRecord);
                    const grid = Ext.ComponentQuery.query('#productosPanel')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0);
                    }
                }
            },
            {
                text: 'Update',
                handler: () => {
                    if (productoStore.getModifiedRecords().length > 0) {
                        productoStore.sync({
                            success: () => {
                                Ext.Msg.alert('Success', 'Changes have been saved successfully.');
                            },
                            failure: (batch) => {
                                let errorMsg = 'Could not save all changes. Details:';
                                batch.exceptions.forEach((exception) => {
                                    errorMsg += `<br>- ${exception.getError().msg}`;
                                });
                                Ext.Msg.alert('Error', errorMsg);
                                productoStore.rejectChanges();
                            }
                        });
                    } else {
                        Ext.Msg.alert('Info', 'No records to update.');
                    }
                }
            },
            {
                text: 'Delete',
                handler: () => {
                    const grid = Ext.ComponentQuery.query('#productosPanel')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                productoStore.remove(selectedRecords);
                                productoStore.sync({
                                    success: () => {
                                        Ext.Msg.alert('Success', 'Record(s) deleted correctly.');
                                    },
                                    failure: () => {
                                        Ext.Msg.alert('Error', 'Could not delete the record(s).');
                                        productoStore.rejectChanges();
                                    }
                                });
                            }
                        });
                    } else {
                        Ext.Msg.alert('Info', 'Please select at least one row to delete.');
                    }
                }
            }
        ]
    });
};

// Hace que la función sea accesible globalmente.
window.createProductoPanel = createProductoPanel;
