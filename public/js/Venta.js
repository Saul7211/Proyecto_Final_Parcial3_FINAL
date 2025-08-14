Ext.define('App.model.Venta',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_venta', type: 'int'},
        {name: 'fecha', type: 'date', dateFormat: 'Y-m-d'},
        {name: 'id_cliente', type: 'int'},
        {name: 'total', type: 'float'},
        {name: 'estado', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'VentaStore',
    model: 'App.model.Venta',
    proxy: {
        type: 'rest',
        url: '/api/Venta.php',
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

const createVentaPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Ventas',
        store: Ext.getStore('VentaStore'),
        itemId: 'VentaGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_venta' },
            { text: 'Fecha', width: 120, dataIndex: 'fecha', xtype: 'datecolumn', format: 'Y-m-d', editor: 'datefield' },
            { text: 'ID Cliente', width: 100, dataIndex: 'id_cliente', editor: 'numberfield' },
            { text: 'Total', width: 80, dataIndex: 'total', xtype: 'numbercolumn', format: '0.00' },
            { text: 'Estado', width: 120, dataIndex: 'estado', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('VentaStore');
                    const newRecord = new App.model.Venta({
                        id_venta: null,
                        fecha: new Date(),
                        id_cliente: null,
                        total: 0.0,
                        estado: ''
                    });
                    store.insert(0, newRecord); 
                    const grid = Ext.ComponentQuery.query('#VentaGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); 
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('VentaStore');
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
                                store.rejectChanges(); 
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
                    const grid = Ext.ComponentQuery.query('#VentaGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('VentaStore');
                                store.remove(selectedRecords);
                                store.sync({
                                    success: () => {
                                        Ext.Msg.alert('Success', 'Record(s) deleted correctly.');
                                    },
                                    failure: () => {
                                        Ext.Msg.alert('Error', 'Could not delete the record(s).');
                                        store.rejectChanges(); 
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


window.createVentaPanel = createVentaPanel;
