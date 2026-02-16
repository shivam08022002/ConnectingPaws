import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS = {
  primary: '#4A7C59',
  primaryLight: '#E8F5E9',
  secondary: '#5B9BD5',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  warning: '#FFB74D',
  danger: '#E57373',
  success: '#81C784',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const TASKS = [
  {id: '1', title: 'Morning Feeding', assignee: 'Priya Sharma', time: '8:00 AM', status: 'Completed', category: 'Feeding'},
  {id: '2', title: 'Medical Rounds', assignee: 'Rahul Verma', time: '10:00 AM', status: 'In Progress', category: 'Medical'},
  {id: '3', title: 'Adoption Meet - Luna', assignee: 'Anita Singh', time: '2:00 PM', status: 'Pending', category: 'Adoption'},
  {id: '4', title: 'Evening Walk', assignee: null, time: '5:00 PM', status: 'Unassigned', category: 'Exercise'},
  {id: '5', title: 'Cage Cleaning', assignee: null, time: '6:00 PM', status: 'Unassigned', category: 'Cleaning'},
  {id: '6', title: 'Night Feeding', assignee: 'Priya Sharma', time: '8:00 PM', status: 'Pending', category: 'Feeding'},
];

const VOLUNTEERS = [
  {id: '1', name: 'Priya Sharma', available: true},
  {id: '2', name: 'Rahul Verma', available: true},
  {id: '3', name: 'Anita Singh', available: false},
  {id: '4', name: 'Vikram Patel', available: true},
];

function Header({onBack, title, onAdd}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
        <Ionicons name="add" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function StatusBadge({status}) {
  const colors = {
    Completed: {bg: '#E8F5E9', text: '#2E7D32'},
    'In Progress': {bg: '#E3F2FD', text: '#1565C0'},
    Pending: {bg: '#FFF3E0', text: '#EF6C00'},
    Unassigned: {bg: '#FFEBEE', text: '#C62828'},
  };
  const c = colors[status] || colors.Pending;
  return (
    <View style={[styles.statusBadge, {backgroundColor: c.bg}]}>
      <Text style={[styles.statusText, {color: c.text}]}>{status}</Text>
    </View>
  );
}

function TaskCard({item, onAssign}) {
  const getCategoryIcon = () => {
    switch (item.category) {
      case 'Feeding': return 'restaurant';
      case 'Medical': return 'medkit';
      case 'Adoption': return 'heart';
      case 'Exercise': return 'walk';
      case 'Cleaning': return 'sparkles';
      default: return 'clipboard';
    }
  };

  return (
    <View style={styles.taskCard}>
      <View style={styles.taskIconWrap}>
        <Ionicons name={getCategoryIcon()} size={20} color={COLORS.primary} />
      </View>
      <View style={styles.taskContent}>
        <Text style={styles.taskTitle}>{item.title}</Text>
        <View style={styles.taskMeta}>
          <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.taskTime}>{item.time}</Text>
        </View>
        {item.assignee ? (
          <View style={styles.assigneeRow}>
            <View style={styles.assigneeAvatar}>
              <Text style={styles.assigneeInitial}>{item.assignee[0]}</Text>
            </View>
            <Text style={styles.assigneeName}>{item.assignee}</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.assignBtn} onPress={() => onAssign(item)}>
            <Ionicons name="person-add-outline" size={14} color={COLORS.accent} />
            <Text style={styles.assignBtnText}>Assign Volunteer</Text>
          </TouchableOpacity>
        )}
      </View>
      <StatusBadge status={item.status} />
    </View>
  );
}

function CreateTaskModal({visible, onClose, onCreate}) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  if (!visible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create New Task</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.modalBody}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Task Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter task title"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Time</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 10:00 AM"
              placeholderTextColor={COLORS.textMuted}
              value={time}
              onChangeText={setTime}
            />
          </View>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => {
            if (title.trim()) {
              onCreate({title, time});
              setTitle('');
              setTime('');
            }
          }}>
          <Text style={styles.createBtnText}>Create Task</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TaskManager({onBack}) {
  const [showModal, setShowModal] = useState(false);
  const [tasks, setTasks] = useState(TASKS);

  const handleAssign = (task) => {
    Alert.alert(
      'Assign Volunteer',
      `Select a volunteer for "${task.title}"`,
      VOLUNTEERS.filter(v => v.available).map(v => ({
        text: v.name,
        onPress: () => {
          setTasks(prev =>
            prev.map(t =>
              t.id === task.id ? {...t, assignee: v.name, status: 'Pending'} : t
            )
          );
        },
      })).concat([{text: 'Cancel', style: 'cancel'}])
    );
  };

  const handleCreate = ({title, time}) => {
    const newTask = {
      id: String(Date.now()),
      title,
      time: time || 'TBD',
      assignee: null,
      status: 'Unassigned',
      category: 'Other',
    };
    setTasks(prev => [...prev, newTask]);
    setShowModal(false);
    Alert.alert('Success', 'Task created successfully!');
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'Completed').length,
    unassigned: tasks.filter(t => t.status === 'Unassigned').length,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header onBack={onBack} title="Task Manager" onAdd={() => setShowModal(true)} />
      
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.success}]}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, {color: COLORS.danger}]}>{stats.unassigned}</Text>
          <Text style={styles.statLabel}>Unassigned</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Today's Tasks</Text>
        {tasks.map(task => (
          <TaskCard key={task.id} item={task} onAssign={handleAssign} />
        ))}
      </ScrollView>

      <CreateTaskModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreate}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.background},
  scrollView: {flex: 1},
  scrollContent: {padding: 16, paddingBottom: 40},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 8},
  headerTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  addBtn: {padding: 8},
  statsBar: {
    flexDirection: 'row', backgroundColor: COLORS.white, paddingVertical: 12,
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  statItem: {flex: 1, alignItems: 'center'},
  statValue: {fontSize: 20, fontWeight: '900', color: COLORS.primary},
  statLabel: {fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2},
  sectionTitle: {fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12},
  taskCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card,
    borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  taskIconWrap: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  taskContent: {flex: 1},
  taskTitle: {fontSize: 15, fontWeight: '700', color: COLORS.text},
  taskMeta: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4},
  taskTime: {fontSize: 12, color: COLORS.textMuted},
  assigneeRow: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6},
  assigneeAvatar: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.secondaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  assigneeInitial: {fontSize: 11, fontWeight: '700', color: COLORS.secondary},
  assigneeName: {fontSize: 12, fontWeight: '600', color: COLORS.textSecondary},
  assignBtn: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6},
  assignBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.accent},
  statusBadge: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6},
  statusText: {fontSize: 10, fontWeight: '700'},
  modalOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20,
  },
  modal: {backgroundColor: COLORS.white, borderRadius: 20, padding: 20},
  modalHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20},
  modalTitle: {fontSize: 18, fontWeight: '800', color: COLORS.text},
  modalBody: {marginBottom: 20},
  inputGroup: {marginBottom: 16},
  label: {fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8},
  input: {
    backgroundColor: COLORS.background, borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 15, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border,
  },
  createBtn: {backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center'},
  createBtnText: {fontSize: 16, fontWeight: '800', color: COLORS.white},
});
