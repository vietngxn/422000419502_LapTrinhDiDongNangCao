import { fetchProducts, Product } from '@/service/products';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const dark = useColorScheme() !== 'light';
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(insets.top + 132);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await fetchProducts());
    } catch (e) {
      setError('Lỗi kết nối mạng');
    } finally {
      setLoading(false);
    }
  };

  const simulateError = () => {
    setLoading(false);
    setProducts([]);
    setError('Mất kết nối mạng. Vui lòng thử lại.');
  };

  useEffect(() => {
    fetchProducts()
      .then((data) => setProducts(data))
      .catch((e) => setError('Lỗi kết nối mạng'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const tint = dark ? 'dark' : 'light';
  const glassStyle = dark ? styles.glassDark : styles.glassLight;
  const textStyle = dark ? styles.textLight : styles.textDark;
  const bottomInset = insets.bottom + 10;

  return (
    <View style={[styles.screen, dark ? styles.bgDark : styles.bgLight]}>
      <View pointerEvents="none" style={[styles.glow, styles.glowTop]} />
      <View pointerEvents="none" style={[styles.glow, styles.glowMid]} />
      <View pointerEvents="none" style={[styles.glow, styles.glowBot]} />

      {loading ? (
        <View style={[styles.stateWrap, { paddingTop: headerHeight + 12, paddingBottom: bottomInset + 72 }]}>
          <BlurView intensity={85} tint={tint} style={[styles.glass, glassStyle, styles.stateBox]}>
            <ActivityIndicator size="large" color="#38BDF8" />
            <Text style={[styles.fontRegular, textStyle]}>Đang tải sản phẩm...</Text>
          </BlurView>
        </View>
      ) : error ? (
        <View style={[styles.stateWrap, { paddingTop: headerHeight + 12, paddingBottom: bottomInset + 72 }]}>
          <BlurView intensity={85} tint={tint} style={[styles.glass, styles.errorBox, styles.stateBox]}>
            <Text style={styles.errorText}>{error}</Text>
          </BlurView>
        </View>
      ) : (
        <FlatList
          data={filtered}
          numColumns={2}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.list,
            { paddingTop: headerHeight + 12, paddingBottom: bottomInset + 76 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <BlurView intensity={60} tint={tint} style={[styles.glass, glassStyle, styles.stateBox]}>
              <Text style={[styles.fontRegular, textStyle]}>Không tìm thấy sản phẩm</Text>
            </BlurView>
          }
          renderItem={({ item }) => (
            <BlurView intensity={35} tint={tint} style={[styles.glass, glassStyle, styles.card]}>
              <Image source={{ uri: item.picture }} style={styles.image} contentFit="cover" />
              <Text style={[styles.name, textStyle]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.price, dark ? styles.priceDark : styles.priceLight]}>
                {item.price.toLocaleString('vi-VN')} đ
              </Text>
            </BlurView>
          )}
        />
      )}

      <BlurView
        intensity={75}
        tint={tint}
        onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
        style={[
          styles.stickyHeader,
          dark ? styles.headerDark : styles.headerLight,
          { paddingTop: insets.top + 8 },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, textStyle]}>Sản phẩm</Text>
            <Text style={[styles.subtitle, dark ? styles.subDark : styles.subLight]}>
              {filtered.length} mặt hàng
            </Text>
          </View>
          <View style={[styles.glass, styles.logoBadge]}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
        </View>

        <View style={[styles.searchWrap, dark ? styles.searchDark : styles.searchLight]}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor={dark ? 'rgba(224,242,254,0.55)' : 'rgba(10,37,64,0.45)'}
            style={[styles.search, textStyle]}
          />
        </View>
      </BlurView>

      <BlurView
        intensity={70}
        tint={tint}
        style={[styles.glass, glassStyle, styles.dock, { bottom: bottomInset }]}
      >
        <Pressable style={[styles.pill, styles.pillWhite]} onPress={() => load()}>
          <Text style={[styles.pillText, styles.textDark]}>Tải sản phẩm</Text>
        </Pressable>
        <Pressable style={[styles.pill, styles.pillDanger]} onPress={simulateError}>
          <Text style={[styles.pillText, styles.textLight]}>Giả lập lỗi</Text>
        </Pressable>
        <Pressable style={[styles.pill, styles.pillBlue]} onPress={() => load()}>
          <Text style={[styles.pillText, styles.textLight]}>Làm mới</Text>
        </Pressable>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  bgDark: {
    backgroundColor: '#061326',
  },
  bgLight: {
    backgroundColor: '#EAF3FC',
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowTop: {
    top: -70,
    left: -40,
    width: 300,
    height: 300,
    backgroundColor: 'rgba(2, 132, 199, 0.35)',
  },
  glowMid: {
    top: '35%',
    right: -80,
    width: 280,
    height: 280,
    backgroundColor: 'rgba(0, 78, 146, 0.38)',
  },
  glowBot: {
    bottom: -60,
    left: 20,
    width: 260,
    height: 260,
    backgroundColor: 'rgba(56, 189, 248, 0.24)',
  },
  glass: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 6,
  },
  glassDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  glassLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.18)',
  },
  headerDark: {
    backgroundColor: 'rgba(6, 19, 38, 0.45)',
  },
  headerLight: {
    backgroundColor: 'rgba(234, 243, 252, 0.55)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
    marginTop: -30
  },
  logoBadge: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  logo: {
    width: 120,
    height: 60,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 28,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    marginTop: 2,
  },
  fontRegular: {
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  textLight: {
    color: '#F0F7FF',
  },
  textDark: {
    color: '#0A2540',
  },
  subDark: {
    color: 'rgba(224, 242, 254, 0.65)',
  },
  subLight: {
    color: 'rgba(10, 37, 64, 0.6)',
  },
  searchWrap: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',

  },
  searchDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  search: {
    fontFamily: 'PlusJakartaSans_400Regular',
    height: 44,
    paddingHorizontal: 18,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },
  row: {
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 12,
    gap: 8,
  },
  image: {
    width: '100%',
    height: 112,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  name: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 15,
  },
  price: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
  },
  priceDark: {
    color: '#38BDF8',
  },
  priceLight: {
    color: '#006BB6',
  },
  stateWrap: {
    flex: 1,
    paddingHorizontal: 16,
  },
  stateBox: {
    flex: 1,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: 'rgba(248, 113, 113, 0.4)',
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#FECACA',
    fontSize: 15,
    textAlign: 'center',
  },
  dock: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 6,
    padding: 6,
    borderRadius: 999,
  },
  pill: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  pillWhite: {
    backgroundColor: '#FFFFFF',
  },
  pillDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.72)',
  },
  pillBlue: {
    backgroundColor: 'rgba(2, 132, 199, 0.78)',
  },
  pillText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
  },
});
