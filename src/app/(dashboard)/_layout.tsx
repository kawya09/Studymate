import type { ColorValue } from "react-native"
import { Redirect, Tabs } from "expo-router"
import { Icon, type IconName } from "@/components/ui/Icon"
import { LoadingView } from "@/components/ui/LoadingView"
import { StudyDataProvider } from "@/context/StudyDataContext"
import { useAuth } from "@/hooks/useAuth"
import { useStudyData } from "@/hooks/useStudyData"
import { Colors } from "@/constants/theme"

interface TabIconProps {
  name: IconName
  color: ColorValue
  size: number
}

const TabIcon = ({ name, color, size }: TabIconProps) => (
  <Icon name={name} size={size} color={typeof color === "string" ? color : Colors.primary} />
)

const DashboardTabs = () => {
  const { loading } = useStudyData()
  if (loading) return <LoadingView message="Loading your study space" />

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.inkFaint,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.line,
          paddingTop: 4
        }
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <TabIcon name="home-filled" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          tabBarIcon: ({ color, size }) => <TabIcon name="assignment" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Schedule",
          tabBarIcon: ({ color, size }) => <TabIcon name="event" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size }) => <TabIcon name="insights" color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <TabIcon name="person" color={color} size={size} />
        }}
      />
      {/* Reached from Home and Profile, so they stay out of the tab bar. */}
      <Tabs.Screen name="subjects" options={{ href: null }} />
      <Tabs.Screen name="exams" options={{ href: null }} />
    </Tabs>
  )
}

const DashboardLayout = () => {
  const { user, loading } = useAuth()

  if (loading) return <LoadingView message="Opening StudyMate" />
  // Every dashboard screen requires a signed-in student.
  if (!user) return <Redirect href="/login" />

  return (
    <StudyDataProvider>
      <DashboardTabs />
    </StudyDataProvider>
  )
}

export default DashboardLayout
