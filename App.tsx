import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackScreenProps } from '@react-navigation/stack';
import { Picker } from '@react-native-picker/picker';

// =================== Type Definitions ===================
type MenuItem = {
  dishName: string;
  description: string;
  price: number;
  course: 'Starter' | 'Main' | 'Dessert';
};

type RootStackParamList = {
  Home: undefined;
  AddMenuItem: { menuItems: MenuItem[]; setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>> };
  Filter: { menuItems: MenuItem[] };
};

const Stack = createStackNavigator<RootStackParamList>();

// =================== Add Menu Item Screen ===================
type AddMenuItemProps = StackScreenProps<RootStackParamList, 'AddMenuItem'>;

const AddMenuItemScreen: React.FC<AddMenuItemProps> = ({ navigation, route }) => {
  const { menuItems, setMenuItems } = route.params;
  const [dishName, setDishName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [course, setCourse] = useState<'Starter' | 'Main' | 'Dessert'>('Starter');

  const addMenuItem = () => {
    if (!dishName || !description || !price || !course) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const newItem: MenuItem = {
      dishName,
      description,
      price: parseFloat(price),
      course,
    };

    setMenuItems([...menuItems, newItem]);
    Alert.alert('Success', 'Menu item added!');
    setDishName('');
    setDescription('');
    setPrice('');
    setCourse('Starter');
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.heading}>Add Menu Item</Text>

        <TextInput
          style={styles.input}
          placeholder="Dish Name"
          value={dishName}
          onChangeText={setDishName}
        />

        <TextInput
          style={styles.input}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
        />

        <TextInput
          style={styles.input}
          placeholder="Price (e.g. 59.99)"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />

        <Text style={styles.label}>Select Course:</Text>
        <Picker
          selectedValue={course}
          style={styles.picker}
          onValueChange={(itemValue) => setCourse(itemValue as 'Starter' | 'Main' | 'Dessert')}
        >
          <Picker.Item label="Starter" value="Starter" />
          <Picker.Item label="Main" value="Main" />
          <Picker.Item label="Dessert" value="Dessert" />
        </Picker>

        <Button title="Save Item" color="#8B4513" onPress={addMenuItem} />
      </ScrollView>
    </SafeAreaView>
  );
};

// =================== Home Screen ===================
type HomeProps = StackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<HomeProps & { menuItems: MenuItem[]; setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>> }> = ({
  navigation,
  menuItems,
  setMenuItems,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Christoffel’s Menu</Text>
      <Text style={styles.subHeading}>Total Items: {menuItems.length}</Text>

      <FlatList
        data={menuItems}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.dishName}>{item.dishName}</Text>
            <Text>{item.description}</Text>
            <Text>R{item.price.toFixed(2)}</Text>
            <Text style={styles.courseText}>{item.course}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No items yet.</Text>}
      />

      <View style={styles.buttonContainer}>
        <Button
          title="Add New Item"
          onPress={() => navigation.navigate('AddMenuItem', { menuItems, setMenuItems })}
          color="#D2691E"
        />
        <Button
          title="Filter by Course"
          onPress={() => navigation.navigate('Filter', { menuItems })}
          color="#A0522D"
        />
      </View>
    </SafeAreaView>
  );
};

// =================== Filter by Course Screen ===================
type FilterProps = StackScreenProps<RootStackParamList, 'Filter'>;

const FilterByCourseScreen: React.FC<FilterProps> = ({ route }) => {
  const { menuItems } = route.params;
  const [selectedCourse, setSelectedCourse] = useState<'All' | 'Starter' | 'Main' | 'Dessert'>('All');

  const filteredItems =
    selectedCourse === 'All'
      ? menuItems
      : menuItems.filter((item) => item.course === selectedCourse);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Filter by Course</Text>


      <Picker
        selectedValue={selectedCourse}
        style={styles.picker}
        onValueChange={(itemValue) =>
          setSelectedCourse(itemValue as 'All' | 'Starter' | 'Main' | 'Dessert')
        }
      >
        <Picker.Item label="All" value="All" />
        <Picker.Item label="Starter" value="Starter" />
        <Picker.Item label="Main" value="Main" />
        <Picker.Item label="Dessert" value="Dessert" />
      </Picker>

      <FlatList
        data={filteredItems}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.dishName}>{item.dishName}</Text>
            <Text>{item.description}</Text>
            <Text>R{item.price.toFixed(2)}</Text>
            <Text style={styles.courseText}>{item.course}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No items for this course.</Text>}
      />
    </SafeAreaView>
  );
};

// =================== Main App ===================
export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home">
          {(props) => (
            <HomeScreen {...props} menuItems={menuItems} setMenuItems={setMenuItems} />
          )}
        </Stack.Screen>
        <Stack.Screen name="AddMenuItem">
          {(props) => (
            <AddMenuItemScreen
              {...props}
              route={{ ...props.route, params: { menuItems, setMenuItems } }}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Filter">
          {(props) => (
            <FilterByCourseScreen
              {...props}
              route={{ ...props.route, params: { menuItems } }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// =================== Styles ===================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E1',
    padding: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#8B4513',
    marginBottom: 10,
    textAlign: 'center',
  },
  subHeading: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 16,
    color: '#5C4033',
  },
  input: {
    borderWidth: 1,
    borderColor: '#8B4513',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#FFF',
  },
  label: {
    marginVertical: 5,
    color: '#5C4033',
  },
  picker: {
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 10,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DEB887',
  },
  dishName: {
    fontWeight: 'bold',
    color: '#A0522D',
    fontSize: 16,
  },
  courseText: {
    color: '#8B0000',
    marginTop: 5,
  },
  empty: {
    textAlign: 'center',
    color: '#555',
    marginTop: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});
