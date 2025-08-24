import React from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  StatusBar,
  Dimensions 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const Home = ({ navigation }) => {
  const menuItems = [
    {
      title: "Register FIR",
      subtitle: "File new complaint",
      icon: "document-text",
      gradient: ['#6366f1', '#4f46e5'],
      accentColor: '#6366f1',
      onPress: () => navigation.navigate('FIRRegistration')
    },
    {
      title: "Criminal Records",
      subtitle: "Search database",
      icon: "people",
      gradient: ['#8b5cf6', '#7c3aed'],
      accentColor: '#8b5cf6',
      onPress: () => navigation.navigate('CriminalListScreen')
    },
    {
      title: "Data Analytics",
      subtitle: "View insights",
      icon: "analytics",
      gradient: ['#10b981', '#059669'],
      accentColor: '#10b981',
      onPress: () => navigation.navigate('DataAnalytics')
    },
    {
      title: "Group Chat",
      subtitle: "Communicate with team",
      icon: "chatbubbles",
      gradient: ['#10b981', '#059669'],
      accentColor: '#10b981',
      onPress: () => navigation.navigate('ChatScreen', { groupId: 'default-group' })
    },
    {
      title: "Logout",
      subtitle: "Sign out safely",
      icon: "log-out",
      gradient: ['#f59e0b', '#d97706'],
      accentColor: '#f59e0b',
      onPress: () => navigation.navigate('Login')
    }
  ];

  const quickStats = [
    { number: "247", label: "Active FIRs", icon: "document-text", color: "#6366f1", bgColor: "#6366f120" },
    { number: "89%", label: "Resolution Rate", icon: "checkmark-circle", color: "#10b981", bgColor: "#10b98120" },
    { number: "12", label: "Today's Cases", icon: "time", color: "#f59e0b", bgColor: "#f59e0b20" }
  ];

  const GlassCard = ({ children, style }) => (
    <View style={[styles.glassCard, style]}>
      {children}
    </View>
  );

  const StatCard = ({ stat }) => (
    <GlassCard style={styles.statCard}>
      <View style={styles.statContent}>
        <View style={[styles.statIconContainer, { backgroundColor: stat.bgColor }]}>
          <Ionicons name={stat.icon} size={22} color={stat.color} />
        </View>
        <Text style={styles.statNumber}>{stat.number}</Text>
        <Text style={styles.statLabel}>{stat.label}</Text>
      </View>
    </GlassCard>
  );

  const MenuCard = ({ item, index }) => (
    <TouchableOpacity 
      style={[styles.menuCardContainer, { marginTop: index * 2 }]}
      onPress={item.onPress}
      activeOpacity={0.9}
    >
      <GlassCard style={styles.menuCard}>
        <View style={styles.menuCardContent}>
          <LinearGradient
            colors={item.gradient}
            style={styles.menuIconGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name={item.icon} size={22} color="white" />
          </LinearGradient>
          
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
          </View>
          
          <View style={[styles.menuArrow, { backgroundColor: `${item.accentColor}15` }]}>
            <Ionicons name="chevron-forward" size={18} color={item.accentColor} />
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      {/* Dark Header with Gradient */}
      <LinearGradient
        colors={['#0f172a', '#1e293b', '#334155']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#6366f1', '#4f46e5']}
              style={styles.logoGradient}
            >
              <Ionicons name="shield-checkmark" size={26} color="white" />
            </LinearGradient>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.welcomeText}>Welcome back</Text>
            <Text style={styles.appName}>Suraksha Dashboard</Text>
          </View>
        
        </View>
        
        <Text style={styles.headerSubtitle}>
          Manage your policing operations efficiently
        </Text>

        {/* Floating Elements */}
        <View style={[styles.floatingElement, styles.element1]} />
        <View style={[styles.floatingElement, styles.element2]} />
        <View style={[styles.floatingElement, styles.element3]} />
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Quick Overview</Text>
          <View style={styles.statsGrid}>
            {quickStats.map((stat, index) => (
              <StatCard key={index} stat={stat} />
            ))}
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.menuList}>
            {menuItems.map((item, index) => (
              <MenuCard key={index} item={item} index={index} />
            ))}
          </View>
        </View>

        {/* Feature Highlight */}
        <GlassCard style={styles.featureCard}>
          <LinearGradient
            colors={['#1e293b', '#334155']}
            style={styles.featureGradient}
          >
            <View style={styles.featureContent}>
              <View style={styles.featureIcon}>
                <LinearGradient
                  colors={['#6366f1', '#4f46e5']}
                  style={styles.featureIconGradient}
                >
                  <Ionicons name="trending-up" size={28} color="white" />
                </LinearGradient>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Enhanced Analytics</Text>
                <Text style={styles.featureDescription}>
                  Get deeper insights with our advanced data visualization tools
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.featureButton}
                onPress={() => navigation.navigate('DataAnalytics')}
              >
                <Text style={styles.featureButtonText}>Explore</Text>
                <Ionicons name="arrow-forward" size={14} color="#6366f1" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </GlassCard>

        {/* Bottom Accent */}
        <View style={styles.bottomAccent}>
          <LinearGradient
            colors={['#6366f1', '#8b5cf6', '#10b981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.accentGradient}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingTop: StatusBar.currentHeight || 84,
    paddingHorizontal: 20,
    paddingBottom: 32,
    position: 'relative',
    overflow: 'hidden',
  
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 50,
    opacity: 0.1,
  },
  element1: {
    width: 100,
    height: 100,
    backgroundColor: '#6366f1',
    top: -50,
    right: -30,
  },
  element2: {
    width: 60,
    height: 60,
    backgroundColor: '#10b981',
    bottom: -30,
    left: -20,
  },
  element3: {
    width: 80,
    height: 80,
    backgroundColor: '#8b5cf6',
    top: '40%',
    right: -40,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    zIndex: 1,
  },
  logoContainer: {
    marginRight: 16,
  },
  logoGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  headerText: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 15,
    color: '#94a3b8',
    fontWeight: '500',
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 2,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    marginLeft: 64,
    zIndex: 1,
  },
  content: {
    flex: 1,
    backgroundColor: '#1e293b',
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  glassCard: {
    backgroundColor: 'rgba(51, 65, 85, 0.6)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    backdropFilter: 'blur(10px)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 16,
  },
  statsSection: {
    marginBottom: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  statContent: {
    padding: 16,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
    textAlign: 'center',
  },
  menuSection: {
    marginBottom: 32,
  },
  menuList: {
    gap: 12,
  },
  menuCardContainer: {
    transform: [{ translateX: 0 }],
  },
  menuCard: {
    overflow: 'hidden',
  },
  menuCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  menuIconGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '500',
  },
  menuArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCard: {
    overflow: 'hidden',
    marginBottom: 24,
  },
  featureGradient: {
    padding: 20,
  },
  featureContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    marginRight: 16,
  },
  featureIconGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  featureText: {
    flex: 1,
    marginRight: 16,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '500',
    lineHeight: 18,
  },
  featureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  featureButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366f1',
  },
  bottomAccent: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 8,
  },
  accentGradient: {
    flex: 1,
  },
});

export default Home;
