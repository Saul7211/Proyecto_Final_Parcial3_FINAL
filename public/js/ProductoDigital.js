Ext.define('App.model.ProductoDigital',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_producto', type: 'int'},
        {name: 'url_descarga', type: 'string'},
        {name: 'licencia', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'ProductoDigitalStore',
    model: 'App.model.ProductoDigital',
    proxy: {
        type: 'rest',
        url: '/api/ProductoDigital.php',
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


const createProductoDigitalPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Productos Digitales',
        store: Ext.getStore('ProductoDigitalStore'),
        itemId: 'ProductoDigitalGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_producto' },
            { text: 'URL de Descarga', width: 120, dataIndex: 'url_descarga', editor: 'textfield' },
            { text: 'Licencia', width: 120, dataIndex: 'licencia', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('ProductoDigitalStore');
                    const newRecord = new App.model.ProductoDigital({
                        id_producto: null,
                        url_descarga: '',
                        licencia: ''
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#ProductoDigitalGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('ProductoDigitalStore');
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
                    const grid = Ext.ComponentQuery.query('#ProductoDigitalGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('ProductoDigitalStore');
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
window.createProductoDigitalPanel = createProductoDigitalPanel;
