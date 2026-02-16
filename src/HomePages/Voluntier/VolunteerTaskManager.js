import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getMyTasksApi } from '../../apiServices';

const COLORS = {
  primary: '#2E7D32',
  primaryLight: '#E8F5E9',
  secondary: '#1976D2',
  secondaryLight: '#E3F2FD',
  accent: '#FF8A65',
  accentLight: '#FBE9E7',
  warning: '#FFB74D',
  warningLight: '#FFF8E1',
  success: '#81C784',
  danger: '#E57373',
  white: '#FFFFFF',
  background: '#F5F7F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
};

const TASK_TYPES = [
  { id: 'feeding', name: 'Pet Feeding', icon: 'restaurant', color: COLORS.primary },
  { id: 'medical', name: 'Medical Care', icon: 'medical', color: COLORS.warning },
  { id: 'walking', name: 'Dog Walking', icon: 'walk', color: COLORS.secondary },
  { id: 'grooming', name: 'Grooming', icon: 'cut', color: COLORS.accent },
  { id: 'rescue', name: 'Rescue Mission', icon: 'car', color: COLORS.danger },
  { id: 'adoption', name: 'Adoption Event', icon: 'home', color: COLORS.primary },
];

const DUMMY_SCHEDULED_TASKS = [
  {
    id: '1',
    title: 'Morning Feeding - Shelter A',
    type: 'feeding',
    date: '2024-12-28',
    startTime: '08:00',
    endTime: '09:00',
    location: 'Main Shelter, Sector 22',
    description: 'Feed 15 dogs and 8 cats, clean feeding areas',
    priority: 'High',
    status: 'scheduled',
    reminder: '15 mins before',
    notes: 'Special diet for dogs in kennel 3-5',
  },
  {
    id: '2',
    title: 'Dog Walking Session',
    type: 'walking',
    date: '2024-12-28',
    startTime: '10:00',
    endTime: '11:30',
    location: 'Kennel Area, Sector 22',
    description: 'Walk 6 dogs, 30 mins each',
    priority: 'Medium',
    status: 'scheduled',
    reminder: '30 mins before',
    notes: 'Dogs: Max, Luna, Bruno, Bella, Rocky, Daisy',
  },
  {
    id: '3',
    title: 'Emergency Medical Response',
    type: 'medical',
    date: '2024-12-28',
    startTime: '14:00',
    endTime: '15:30',
    location: 'Emergency Clinic, Sector 15',
    description: 'Assist with injured stray treatment',
    priority: 'Critical',
    status: 'scheduled',
    reminder: 'Immediate',
    notes: 'Golden retriever with leg injury',
  },
  {
    id: '4',
    title: 'Evening Feeding Rounds',
    type: 'feeding',
    date: '2024-12-28',
    startTime: '18:00',
    endTime: '19:00',
    location: 'Multiple Locations',
    description: 'Feed stray animals at 3 locations',
    priority: 'Medium',
    status: 'scheduled',
    reminder: '30 mins before',
    notes: 'Sector 14, 15, 22 feeding points',
  },
  {
    id: '5',
    title: 'Weekend Adoption Event',
    type: 'adoption',
    date: '2024-12-29',
    startTime: '11:00',
    endTime: '16:00',
    location: 'Community Center, Sector 23',
    description: 'Help with adoption event setup and animal care',
    priority: 'High',
    status: 'scheduled',
    reminder: '1 hour before',
    notes: 'Bring adoption forms and vaccination records',
  },
];

function Header({onBack, title, onAddTask}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.addBtn} onPress={onAddTask}>
        <Ionicons name="add-circle" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function TaskCard({task, onEdit, onDelete, onComplete, onViewDetails}) {
  const taskType = TASK_TYPES.find(type => type.id === task.type);
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return COLORS.success;
      case 'in_progress': return COLORS.warning;
      case 'scheduled': return COLORS.primary;
      default: return COLORS.textSecondary;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return COLORS.danger;
      case 'High': return COLORS.warning;
      case 'Medium': return COLORS.primary;
      default: return COLORS.textSecondary;
    }
  };

  return (
    <View style={styles.taskCard}>
      <View style={styles.taskHeader}>
        <View style={styles.taskLeft}>
          <View style={[styles.taskTypeIcon, {backgroundColor: taskType.color + '20'}]}>
            <Ionicons name={taskType.icon} size={20} color={taskType.color} />
          </View>
          <View style={styles.taskTitleWrap}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskTime}>{task.startTime} - {task.endTime}</Text>
          </View>
        </View>
        <View style={styles.taskRight}>
          <View style={[styles.statusBadge, {backgroundColor: getStatusColor(task.status) + '20'}]}>
            <Text style={[styles.statusText, {color: getStatusColor(task.status)}]}>
              {task.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.taskDescription}>{task.description}</Text>
      
      <View style={styles.taskMeta}>
        <View style={styles.taskMetaItem}>
          <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.taskMetaText}>{task.location}</Text>
        </View>
        <View style={[styles.priorityBadge, {backgroundColor: getPriorityColor(task.priority) + '20'}]}>
          <Text style={[styles.priorityText, {color: getPriorityColor(task.priority)}]}>
            {task.priority}
          </Text>
        </View>
      </View>
      
      <View style={styles.taskActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onViewDetails(task)}>
          <Ionicons name="eye-outline" size={16} color={COLORS.primary} />
          <Text style={styles.actionBtnText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(task)}>
          <Ionicons name="create-outline" size={16} color={COLORS.secondary} />
          <Text style={styles.actionBtnText}>Edit</Text>
        </TouchableOpacity>
        {task.status !== 'completed' && (
          <TouchableOpacity style={styles.actionBtn} onPress={() => onComplete(task)}>
            <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.success} />
            <Text style={styles.actionBtnText}>Complete</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(task)}>
          <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
          <Text style={styles.actionBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function AddTaskModal({visible, onClose, onSave, task, taskTypes}) {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    type: task?.type || taskTypes[0]?.id || '',
    date: task?.date || '',
    startTime: task?.startTime || '',
    endTime: task?.endTime || '',
    location: task?.location || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    reminder: task?.reminder || '30 mins before',
    notes: task?.notes || '',
  });

  const handleSave = () => {
    if (!formData.title || !formData.date || !formData.startTime || !formData.endTime) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalSafeArea}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{task ? 'Edit Task' : 'Add New Task'}</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Task Title *</Text>
            <TextInput
              style={styles.formInput}
              value={formData.title}
              onChangeText={(text) => setFormData({...formData, title: text})}
              placeholder="Enter task title"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Task Type</Text>
            <View style={styles.typeSelector}>
              {taskTypes.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeOption,
                    formData.type === type.id && {backgroundColor: type.color + '20', borderColor: type.color}
                  ]}
                  onPress={() => setFormData({...formData, type: type.id})}
                >
                  <Ionicons name={type.icon} size={16} color={type.color} />
                  <Text style={[styles.typeOptionText, formData.type === type.id && {color: type.color}]}>
                    {type.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formSection, {flex: 1}]}>
              <Text style={styles.formLabel}>Date *</Text>
              <TextInput
                style={styles.formInput}
                value={formData.date}
                onChangeText={(text) => setFormData({...formData, date: text})}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={[styles.formSection, {flex: 1}]}>
              <Text style={styles.formLabel}>Priority</Text>
              <TextInput
                style={styles.formInput}
                value={formData.priority}
                onChangeText={(text) => setFormData({...formData, priority: text})}
                placeholder="Medium"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formSection, {flex: 1}]}>
              <Text style={styles.formLabel}>Start Time *</Text>
              <TextInput
                style={styles.formInput}
                value={formData.startTime}
                onChangeText={(text) => setFormData({...formData, startTime: text})}
                placeholder="HH:MM"
              />
            </View>
            <View style={[styles.formSection, {flex: 1}]}>
              <Text style={styles.formLabel}>End Time *</Text>
              <TextInput
                style={styles.formInput}
                value={formData.endTime}
                onChangeText={(text) => setFormData({...formData, endTime: text})}
                placeholder="HH:MM"
              />
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Location</Text>
            <TextInput
              style={styles.formInput}
              value={formData.location}
              onChangeText={(text) => setFormData({...formData, location: text})}
              placeholder="Enter location"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Description</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({...formData, description: text})}
              placeholder="Enter task description"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Reminder</Text>
            <TextInput
              style={styles.formInput}
              value={formData.reminder}
              onChangeText={(text) => setFormData({...formData, reminder: text})}
              placeholder="30 mins before"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Notes</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({...formData, notes: text})}
              placeholder="Additional notes"
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>
        
        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>{task ? 'Update' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function TaskDetailsModal({visible, task, onClose, onCloseTask}) {
  if (!task) return null;
  
  const taskType = TASK_TYPES.find(type => type.id === task.type);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalSafeArea}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Task Details</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.detailSection}>
            <View style={styles.detailHeader}>
              <View style={[styles.detailTypeIcon, {backgroundColor: taskType.color + '20'}]}>
                <Ionicons name={taskType.icon} size={24} color={taskType.color} />
              </View>
              <View style={styles.detailTitleWrap}>
                <Text style={styles.detailTitle}>{task.title}</Text>
                <Text style={styles.detailType}>{taskType.name}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Schedule</Text>
            <View style={styles.detailInfo}>
              <View style={styles.detailInfoItem}>
                <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                <Text style={styles.detailInfoText}>{task.date}</Text>
              </View>
              <View style={styles.detailInfoItem}>
                <Ionicons name="time-outline" size={18} color={COLORS.primary} />
                <Text style={styles.detailInfoText}>{task.startTime} - {task.endTime}</Text>
              </View>
              <View style={styles.detailInfoItem}>
                <Ionicons name="notifications-outline" size={18} color={COLORS.primary} />
                <Text style={styles.detailInfoText}>Reminder: {task.reminder}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Location</Text>
            <View style={styles.detailInfo}>
              <View style={styles.detailInfoItem}>
                <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                <Text style={styles.detailInfoText}>{task.location}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Description</Text>
            <Text style={styles.detailDescription}>{task.description}</Text>
          </View>
          
          {task.notes && (
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>Notes</Text>
              <Text style={styles.detailNotes}>{task.notes}</Text>
            </View>
          )}
        </ScrollView>
        
        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.detailCloseBtn} onPress={onClose}>
            <Text style={styles.detailCloseBtnText}>Close</Text>
          </TouchableOpacity>
          {task.status !== 'completed' && (
            <TouchableOpacity style={styles.completeBtn} onPress={() => onCloseTask(task)}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.white} />
              <Text style={styles.completeBtnText}>Complete Task</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export default function VolunteerTaskManager({onBack}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const apiTasks = await getMyTasksApi();
      
      // Normalize API tasks to match the expected format
      const normalizedApiTasks = apiTasks.map(task => ({
        id: task._id || task.id,
        title: task.title || task.name || 'Untitled Task',
        type: task.type?.toLowerCase() || 'feeding',
        date: task.date || new Date().toISOString().split('T')[0],
        startTime: task.startTime || '09:00',
        endTime: task.endTime || '10:00',
        location: task.location || 'Shelter',
        description: task.description || '',
        priority: task.priority || 'Medium',
        status: task.status || 'scheduled',
        reminder: task.reminder || '30 mins before',
        notes: task.notes || '',
      }));

      // Combine with hardcoded data
      setTasks([...DUMMY_SCHEDULED_TASKS, ...normalizedApiTasks]);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setTasks(DUMMY_SCHEDULED_TASKS); // Fallback to hardcoded only
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setAddModalVisible(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setAddModalVisible(true);
  };

  const handleSaveTask = (taskData) => {
    if (editingTask) {
      setTasks(prev => prev.map(task => 
        task.id === editingTask.id ? { ...task, ...taskData } : task
      ));
      Alert.alert('Success', 'Task updated successfully');
    } else {
      const newTask = {
        id: Date.now().toString(),
        ...taskData,
        status: 'scheduled',
      };
      setTasks(prev => [...prev, newTask]);
      Alert.alert('Success', 'Task added successfully');
    }
  };

  const handleDeleteTask = (task) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setTasks(prev => prev.filter(t => t.id !== task.id));
            Alert.alert('Success', 'Task deleted successfully');
          }
        }
      ]
    );
  };

  const handleCompleteTask = (task) => {
    Alert.alert(
      'Complete Task',
      `Mark "${task.title}" as completed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Complete',
          onPress: () => {
            setTasks(prev => prev.map(t => 
              t.id === task.id ? { ...t, status: 'completed' } : t
            ));
            Alert.alert('Success', 'Task marked as completed');
          }
        }
      ]
    );
  };

  const handleViewDetails = (task) => {
    setSelectedTask(task);
    setDetailsModalVisible(true);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const dateA = new Date(`${a.date} ${a.startTime}`);
    const dateB = new Date(`${b.date} ${b.startTime}`);
    return dateA - dateB;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header 
        onBack={onBack} 
        title="Task Manager" 
        onAddTask={handleAddTask}
      />
      
      <View style={styles.content}>
        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Loading tasks...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tasks.filter(t => t.status === 'scheduled').length}</Text>
                <Text style={styles.statLabel}>Scheduled</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tasks.filter(t => t.status === 'in_progress').length}</Text>
                <Text style={styles.statLabel}>In Progress</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tasks.filter(t => t.status === 'completed').length}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
            </View>

            <FlatList
              data={sortedTasks}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <TaskCard
                  task={item}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onComplete={handleCompleteTask}
                  onViewDetails={handleViewDetails}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.taskList}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="clipboard-outline" size={48} color={COLORS.textMuted} />
                  <Text style={styles.emptyText}>No tasks found</Text>
                </View>
              }
            />
          </>
        )}
      </View>

      <AddTaskModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onSave={handleSaveTask}
        task={editingTask}
        taskTypes={TASK_TYPES}
      />

      <TaskDetailsModal
        visible={detailsModalVisible}
        task={selectedTask}
        onClose={() => setDetailsModalVisible(false)}
        onCloseTask={handleCompleteTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  addBtn: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  taskList: {
    padding: 16,
  },

  // Task Cards
  taskCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  taskTypeIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  taskTitleWrap: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  taskTime: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  taskRight: {
    marginLeft: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  taskDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  taskMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskMetaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  taskActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  // Modal Styles
  modalSafeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  // Form Styles
  formSection: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  formInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.card,
  },
  formTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },

  // Details Modal
  detailSection: {
    marginBottom: 24,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailTitleWrap: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  detailType: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  detailInfo: {
    gap: 8,
  },
  detailInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailInfoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  detailNotes: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  detailCloseBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailCloseBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  completeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.success,
  },
  completeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loaderText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
