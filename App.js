import React, { useState, createContext, useContext } from 'react';
import { FlatList, StyleSheet, Text, View, TextInput, Button, Image, TouchableOpacity, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker'; // ✅ correção do import

const UsuarioContexto = createContext();
const Tab = createMaterialTopTabNavigator();

export default function App() {
  const [usuarios, setUsuarios] = useState([]);

  return (
    <UsuarioContexto.Provider value={{ usuarios, setUsuarios }}>
      <NavigationContainer>
        <View style={estilos.cabecalho}>
          <Text style={estilos.tituloCabecalho}>Cadastro de Serviços</Text>
        </View>

        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#fff',
            tabBarLabelStyle: { fontSize: 18, fontWeight: 'bold', marginTop: 30 },
            tabBarStyle: { backgroundColor: '#022167ff' },
            tabBarIndicatorStyle: { backgroundColor: '#c9ea0bff' },
          }}
        >
          <Tab.Screen name="Buscar" component={ServicosTela} />
          <Tab.Screen name="Poste o Seu" component={PostagemTela} />
          <Tab.Screen name="Opções" component={OpcoesTela} />
        </Tab.Navigator>
      </NavigationContainer>
    </UsuarioContexto.Provider>
  );
}

function ServicosTela() {
  const { usuarios } = useContext(UsuarioContexto);

  return (
    <View style={{ flex: 1, backgroundColor: '#022167ff', padding: 10 }}>
      <FlatList
        data={usuarios}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={
          <Text style={{ color: 'white', textAlign: 'center', marginTop: 50 }}>
            Nenhum usuário cadastrado ainda.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={estilos.cartao}>
            <View style={estilos.containerImagem}>
              {item.foto ? (
                <Image source={{ uri: item.foto }} style={estilos.fotoLista} />
              ) : (
                <View style={estilos.semFoto}>
                  <Text style={{ color: '#fff' }}>Sem foto</Text>
                </View>
              )}
            </View>

            <View style={estilos.infoContainer}>
              <Text style={estilos.texto}>👤 {item.nome}</Text>
              <Text style={estilos.texto}>🛠️ {item.servico}</Text>
              <Text style={estilos.texto}>📍 {item.local}</Text>
              <Text style={estilos.texto}>📱 {item.contato}</Text>

              <TouchableOpacity style={estilos.botao}>
                <Text style={{ color: '#022167ff', fontWeight: 'bold' }}>Entrar em Contato</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

function PostagemTela() {
  const { setUsuarios } = useContext(UsuarioContexto);
  const [nome, setNome] = useState('');
  const [servico, setServico] = useState('');
  const [local, setLocal] = useState('');
  const [foto, setFoto] = useState(null);
  const [contato, setContato] = useState(''); // ✅ inicialização corrigida

  const API_URL = "http://192.168.0.10/crudreact/inserir.php";

  const escolherFoto = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!resultado.canceled) {
      setFoto(resultado.assets[0].uri);
    }
  };

  const salvarUsuario = async () => {
    if (!nome || !servico || !local || !contato) {
      alert('Preencha todos os campos.');
      return;
    }

    const novoUsuario = { nome, servico, local, contato, foto };

    setUsuarios(prev => [...prev, novoUsuario]);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novoUsuario),
      });

      const data = await response.json();

      if (data.success || data.sucesso) {
        alert('Usuário cadastrado com sucesso!');
      } else {
        alert('Erro ao cadastrar no servidor.');
      }
    } catch (error) {
      console.error('Erro ao conectar com o servidor:', error);
      alert('Erro ao conectar com o servidor.');
    }

    setNome('');
    setServico('');
    setLocal('');
    setContato(''); // ✅ reset consistente
    setFoto(null);
  };

  return (
    <View style={estilos.containerCadastro}>
      <TouchableOpacity onPress={escolherFoto} style={estilos.containerFoto}>
        {foto ? (
          <Image source={{ uri: foto }} style={estilos.fotoPerfil} />
        ) : (
          <Text style={{ color: 'white' }}>Adicionar Foto</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={estilos.input}
        placeholder="Nome"
        placeholderTextColor="#999"
        value={nome}
        onChangeText={setNome}
      />
      <TextInput
        style={estilos.input}
        placeholder="Tipo de serviço"
        placeholderTextColor="#999"
        value={servico}
        onChangeText={setServico}
      />
      <TextInput
        style={estilos.input}
        placeholder="Localidade"
        placeholderTextColor="#999"
        value={local}
        onChangeText={setLocal}
      />

      <View style={estilos.pickerContainer}>
        <Picker
          selectedValue={contato}
          onValueChange={(itemValue) => setContato(itemValue)}
          style={estilos.picker}
        >
          <Picker.Item label="Opções de Contato" value="" />
          <Picker.Item label="Whatsapp" value="Whatsapp" />
          <Picker.Item label="Facebook" value="Facebook" />
          <Picker.Item label="Instagram" value="Instagram" />
        </Picker>
      </View>

      <Button title="Salvar" color="#0bc1eaff" onPress={salvarUsuario} />
    </View>
  );
}

function OpcoesTela() {
  const nomes = [{ nome: 'Nome Pessoal ou Social' }, { nome: 'Nome da Empresa' }];
  const tiposServico = [
    { nome: 'Jardinagem' },
    { nome: 'Marcenaria' },
    { nome: 'Reparos Domésticos' },
    { nome: 'Limpeza' },
    { nome: 'Cuidador de Animais' },
  ];
  const localidades = [
    { nome: 'Zona Sul' },
    { nome: 'Zona Norte' },
    { nome: 'Zona Leste' },
    { nome: 'Zona Sudeste' },
  ];
  const formasContato = [
    { nome: 'WhatsApp' },
    { nome: 'Facebook' },
    { nome: 'Instagram' },
  ];

  const renderCard = ({ item }) => (
    <View style={estilos.cartao}>
      <Text style={estilos.texto}>{item.nome}</Text>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#022167ff', padding: 10 }}>
      <Text style={estilos.tituloSecao}>Tipos de Serviço</Text>
      <FlatList data={tiposServico} renderItem={renderCard} keyExtractor={(i, idx) => idx.toString()} />
      <Text style={estilos.tituloSecao}>Localidades</Text>
      <FlatList data={localidades} renderItem={renderCard} keyExtractor={(i, idx) => idx.toString()} />
      <Text style={estilos.tituloSecao}>Nomes</Text>
      <FlatList data={nomes} renderItem={renderCard} keyExtractor={(i, idx) => idx.toString()} />
      <Text style={estilos.tituloSecao}>Formas de Contato</Text>
      <FlatList data={formasContato} renderItem={renderCard} keyExtractor={(i, idx) => idx.toString()} />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    backgroundColor: '#123898ff',
    paddingTop: 50,
    paddingBottom: 15,
    alignItems: 'center',
    shadowColor: '#00000029',
  },
  tituloCabecalho: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  cartao: {
    flexDirection: 'row',
    backgroundColor: '#0ecddfff',
    padding: 15,
    borderRadius: 12,
    marginVertical: 6,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    elevation: 3,
  },
  containerImagem: {
    marginRight: 15,
  },
  fotoLista: {
    width: 150,
    height: 150,
    borderRadius: 10,
  },
  semFoto: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#088ca4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  texto: {
    color: '#fff',
    fontSize: 16,
    marginVertical: 2,
  },
  botao: {
    backgroundColor: '#c9ea0bff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  tituloSecao: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },
  containerCadastro: {
    flex: 1,
    backgroundColor: '#022167ff',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerFoto: {
    backgroundColor: '#0bc1eaff',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  fotoPerfil: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  input: {
    backgroundColor: '#ffffff',
    width: '90%',
    padding: 10,
    marginVertical: 8,
    borderRadius: 8,
    fontSize: 16,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    width: '90%',
    borderRadius: 8,
    marginVertical: 8,
  },
  picker: {
    width: '100%',
    height: 50,
  },
});
