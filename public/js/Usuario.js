Ext.define('App.model.Usuario',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id', type: 'int'},
        {name: 'username', type: 'string'},
        {name: 'password_hash', type: 'string'},
        {name: 'estado', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'UsuarioStore',
    model: 'App.model.Usuario',
    proxy: {
        type: 'rest',
        url: '/api/Usuario.php',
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

const createUsuarioPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Usuarios',
        store: Ext.getStore('UsuarioStore'),
        itemId: 'UsuarioGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id' },
            { text: 'Username', width: 120, dataIndex: 'username', editor: 'textfield' },
            { text: 'Password', width: 120, dataIndex: 'password_hash', editor: 'textfield' },
            { text: 'Estado', width: 120, dataIndex: 'estado', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('UsuarioStore');
                    const newRecord = new App.model.Usuario({
                        id: null,
                        username: '',
                        password_hash: '',
                        estado: ''
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#UsuarioGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('UsuarioStore');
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
                    const grid = Ext.ComponentQuery.query('#UsuarioGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('UsuarioStore');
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


window.createUsuarioPanel = createUsuarioPanel;
