// Definición del modelo para Categoria
Ext.define('App.model.Categoria', {
    extend: 'Ext.data.Model',
    fields: [
        { name: 'id_categoria', mapping: 'id', type: 'int' },
        { name: 'nombre', type: 'string' },
        { name: 'descripcion', type: 'string' },
        { name: 'estado', type: 'bool' },
        { name: 'id_padre', mapping: 'idPadre', type: 'int' }
    ]
});

// Creación del Store para manejar los datos de Categoria
Ext.create('Ext.data.Store', {
    storeId: 'CategoriaStore',
    model: 'App.model.Categoria',
    proxy: {
        type: 'rest',
        url: 'http://localhost:8000/api/Categoria.php', 
        reader: {
            type: 'json',
            rootProperty: 'data'
        },
        writer: {
            type: 'json',
            rootProperty: 'data',
            writeAllFields: true
        },
        appendId: false,
        

        listeners: {
            exception: function(proxy, response, operation) {
                Ext.Msg.alert('Error del Servidor', 
                    'No se pudo conectar con el servidor o la respuesta no es válida. ' +
                    'Por favor, revisa el script api/Categoria.php. ' +
                    'Detalles del error: ' + response.statusText);
            }
        }
    },
    autoLoad: true,
    autoSync: false
});

const createCategoriaPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Categorías',
        store: Ext.getStore('CategoriaStore'),
        itemId: 'CategoriaGrid',
        layout: 'fit',
        columns: [
            { text: 'ID', width: 40, dataIndex: 'id_categoria' },
            { text: 'Nombre', flex: 1, dataIndex: 'nombre' },
            { text: 'Descripción', flex: 1, dataIndex: 'descripcion' },
            { text: 'Estado', width: 80, dataIndex: 'estado', xtype: 'booleancolumn', trueText: 'Activo', falseText: 'Inactivo' },
            { text: 'ID Padre', width: 80, dataIndex: 'id_padre' }
        ],
        tbar: [
            {
                text: 'Add',
                handler: () => {
                    console.log('Botón Add clicado');
                    
                }
            },
            {
                text: 'Update',
                handler: function() {
                    const grid = this.up('grid');
                    const selectedRecord = grid.getSelectionModel().getSelection()[0];
                    if (selectedRecord) {
                        console.log('Botón Update clicado, registro:', selectedRecord);
                      
                    } else {
                        Ext.Msg.alert('Selección', 'Por favor, selecciona un registro para actualizar.');
                    }
                }
            },
            {
                text: 'Delete',
                handler: function() {
                    const grid = this.up('grid');
                    const rec = grid.getSelectionModel().getSelection()[0];
                    if (rec) {
                        Ext.Msg.confirm('Confirmar', '¿Eliminar este registro?', btn => {
                            if (btn === 'yes') {
                                const store = grid.getStore(); 
                                store.remove(rec);
                                store.sync({
                                    success: () => Ext.Msg.alert('Éxito', 'Eliminado correctamente'),
                                    failure: () => Ext.Msg.alert('Error', 'Fallo al eliminar.')
                                });
                            }
                        });
                    } else {
                        Ext.Msg.alert('Selección', 'Por favor, selecciona un registro para eliminar.');
                    }
                }
            }
        ]
    });
};

window.createCategoriaPanel = createCategoriaPanel;
