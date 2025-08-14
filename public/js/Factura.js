Ext.define('App.model.Factura',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_factura', type: 'int'},
        {name: 'id_venta', type: 'int'},
        {name: 'numero', type: 'string'},
        {name: 'clave_acceso', type: 'string'},
        {name: 'fecha_emision', type: 'date', dateFormat: 'Y-m-d'},
        {name: 'estado', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'FacturaStore',
    model: 'App.model.Factura',
    proxy: {
        type: 'rest',
        url: '/api/Factura.php',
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

const createFacturaPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Facturas',
        store: Ext.getStore('FacturaStore'),
        itemId: 'FacturaGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_factura' },
            { text: 'ID Venta', width: 80, dataIndex: 'id_venta', editor: 'numberfield' },
            { text: 'Número', width: 120, dataIndex: 'numero', editor: 'textfield' },
            { text: 'Clave de Acceso', width: 150, dataIndex: 'clave_acceso', editor: 'textfield' },
            { text: 'Fecha de Emisión', width: 120, dataIndex: 'fecha_emision', editor: 'datefield' },
            { text: 'Estado', width: 100, dataIndex: 'estado', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('FacturaStore');
                    const newRecord = new App.model.Factura({
                        id_factura: null,
                        id_venta: null,
                        numero: '',
                        clave_acceso: '',
                        fecha_emision: new Date(),
                        estado: 'PENDIENTE'
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#FacturaGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('FacturaStore');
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
                    const grid = Ext.ComponentQuery.query('#FacturaGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('FacturaStore');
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
window.createFacturaPanel = createFacturaPanel;