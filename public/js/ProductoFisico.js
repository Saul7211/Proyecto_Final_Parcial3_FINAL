Ext.define('App.model.ProductoFisico',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_producto', type: 'int'},
        {name: 'peso', type: 'float'},
        {name: 'alto', type: 'float'},
        {name: 'ancho', type: 'float'},
        {name: 'profundidad', type: 'float'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'ProductoFisicoStore',
    model: 'App.model.ProductoFisico',
    proxy: {
        type: 'rest',
        url: '/api/ProductoFisico.php',
        reader: {
            type: 'json',
            rootProperty: 'data'
        },
        writer:{
            type: 'json',
            rootProperty: 'data',
            writeAllFields: true
        },
        appendId: false
    },
    autoLoad: true,
    autoSync: false
});


const createProductoFisicoPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Productos Físicos',
        store: Ext.getStore('ProductoFisicoStore'),
        itemId: 'ProductoFisicoGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_producto' },
            { text: 'Peso', width: 120, dataIndex: 'peso', editor: 'numberfield' },
            { text: 'Alto', width: 120, dataIndex: 'alto', editor: 'numberfield' },
            { text: 'Ancho', width: 120, dataIndex: 'ancho', editor: 'numberfield' },
            { text: 'Profundidad', width: 120, dataIndex: 'profundidad', editor: 'numberfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('ProductoFisicoStore');
                    const newRecord = new App.model.ProductoFisico({
                        id_producto: null,
                        peso: 0.0,
                        alto: 0.0,
                        ancho: 0.0,
                        profundidad: 0.0
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#ProductoFisicoGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('ProductoFisicoStore');
                    if (store.getModifiedRecords().length > 0) {
                        store.sync({
                            success: () => {
                                Ext.Msg.alert('Success', 'Changes have been saved correctly.');
                            },
                            failure: (batch) => {
                                let errorMsg = 'Could not save all changes. Details:';
                                batch.exceptions.forEach((exception) => {
                                    errorMsg += `<br>- ${exception.getError().msg}`;
                                });
                                Ext.Msg.alert('Error', errorMsg);
                                store.rejectChanges(); // Revertir cambios en caso de error
                            }
                        });
                    } else {
                        Ext.Msg.alert('Info', 'No records to update.');
                    }
                }
            },
            {
                text: 'delete',
                handler: () => {
                    const grid = Ext.ComponentQuery.query('#ProductoFisicoGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('ProductoFisicoStore');
                                store.remove(selectedRecords);
                                store.sync({
                                    success: () => {
                                        Ext.Msg.alert('Success', 'Record(s) deleted correctly.');
                                    },
                                    failure: () => {
                                        Ext.Msg.alert('Error', 'Could not delete the record(s).');
                                        store.rejectChanges(); // Revertir si falla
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
}

// Exportas la función para que 'app.js' pueda usarla.
window.createProductoFisicoPanel = createProductoFisicoPanel;
