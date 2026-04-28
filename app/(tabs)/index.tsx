import { StatusBar } from 'expo-status-bar';
import { FlatList, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useEffect, useState } from 'react';
import busRoutes from '@/data/busRoutes';

export default function HomeScreen() {
  const [selectedRoute, setSelectedRoute] = useState(busRoutes.routes[0]);
  const [region, setRegion] = useState({
    latitude: 17.3850,
    longitude: 78.4867,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  useEffect(() => {
    // Simulate bus movement
    const interval = setInterval(() => {
      updateBusPosition();
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  const updateBusPosition = () => {
    if (selectedRoute.currentStopIndex < selectedRoute.stops.length - 1) {
      setSelectedRoute(prev => ({
        ...prev,
        currentStopIndex: prev.currentStopIndex + 1
      }));
    } else {
      // Reset to first stop when reaching the end
      setSelectedRoute(prev => ({
        ...prev,
        currentStopIndex: 0
      }));
    }

    // Update region to follow the bus
    const currentStop = selectedRoute.stops[selectedRoute.currentStopIndex];
    setRegion({
      latitude: currentStop.lat,
      longitude: currentStop.lng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.routeItem,
        selectedRoute.id === item.id && styles.selectedRoute
      ]}
      onPress={() => {
        setSelectedRoute(item);
        // Reset region when selecting a new route
        setRegion({
          latitude: item.stops[0].lat,
          longitude: item.stops[0].lng,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        });
      }}
    >
      <MaterialCommunityIcons name="bus" size={24} color="#fff" />
      <View style={styles.routeInfo}>
        <Text style={styles.routeName}>{item.name}</Text>
        <Text style={styles.routeDetails}>
          Bus: {item.busId} | Stop: {item.stops[item.currentStopIndex].name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Where is MyBus - Telangana</Text>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={region}
          showsUserLocation={true}
          followsUserLocation={true}
        >
          {/* Draw route polyline */}
          <Polyline
            coordinates={selectedRoute.stops.map(stop => ({
              latitude: stop.lat,
              longitude: stop.lng,
            }))}
            strokeWidth={3}
            strokeColor="rgba(0,122,255,0.8)"
          />

          {/* Current bus position */}
          <Marker
            coordinate={{
              latitude: selectedRoute.stops[selectedRoute.currentStopIndex].lat,
              longitude: selectedRoute.stops[selectedRoute.currentStopIndex].lng,
            }}
            title="Current Bus Location"
            description={`Bus ${selectedRoute.busId}`}
            image={require('@expo/vector-icons/FontAwesome/bus.png')}
            pinColor="#f00"
          />

          {/* Stop markers */}
          {selectedRoute.stops.map((stop, index) => (
            <Marker
              key={index}
              coordinate={{ latitude: stop.lat, longitude: stop.lng }}
              title={stop.name}
              description={`Stop ${index + 1} of ${selectedRoute.stops.length}`}
              image={require('@expo/vector-icons/FontAwesome/map-marker')}
              pinColor={index === selectedRoute.currentStopIndex ? '#f00' : '#007AFF'}
            />
          ))}
        </MapView>
      </View>

      <View style={styles.routesPanel}>
        <Text style={styles.panelTitle}>Active Routes</Text>
        <FlatList
          data={busRoutes.routes}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  mapContainer: {
    flex: 3,
  },
  routesPanel: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 12,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  listContent: {
    paddingBottom: 20,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedRoute: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  routeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  routeDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
