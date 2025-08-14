Ext.define('App.model.PersonaNatural',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_cliente', type: 'int'},
        {name: 'nombres', type: 'string'},
        {name: 'apellidos', type: 'string'},
        {name: 'cedula', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'PersonaNaturalStore',
    model: 'App.model.PersonaNatural',
    proxy: {
        type: 'rest',
        url: '/api/PersonaNatural.php',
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


const createPersonaNaturalPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Personas Naturales',
        store: Ext.getStore('PersonaNaturalStore'),
        itemId: 'PersonaNaturalGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_cliente' },
            { text: 'Nombres', width: 120, dataIndex: 'nombres', editor: 'textfield' },
            { text: 'Apellidos', width: 120, dataIndex: 'apellidos', editor: 'textfield' },
            { text: 'Cédula', width: 120, dataIndex: 'cedula', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('PersonaNaturalStore');
                    const newRecord = new App.model.PersonaNatural({
                        id_cliente: null,
                        nombres: '',
                        apellidos: '',
                        cedula: ''
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#PersonaNaturalGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('PersonaNaturalStore');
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
                    const grid = Ext.ComponentQuery.query('#PersonaNaturalGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('PersonaNaturalStore');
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
window.createPersonaNaturalPanel = createPersonaNaturalPanel;
