import { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useBreakpoint } from '../../hooks/use-breakpoint';
import { useAuth } from '../../context/AuthContext';
import { useCrud } from '../../hooks/useCrud';
import { usersApi } from '../../services/api';
import AppHeader from '../../components/AppHeader';
import Dropdown from '../../components/Dropdown';
import FormModal from '../../components/FormModal';
import ConfirmModal from '../../components/ConfirmModal';
import FieldLabel from '../../components/FieldLabel';
import { makeCommonStyles } from '../../styles/common';
import type { StaffUser } from '../../types';

const ASSIGNABLE_ROLES = [
  { label: 'Vétérinaire', value: 'veterinaire' },
  { label: 'Assistant(e)', value: 'assistant' },
  { label: 'Bénévole', value: 'benevole' },
];

type FormData = { name: string; email: string; role: string };
const EMPTY_FORM: FormData = { name: '', email: '', role: '' };

export default function EquipeScreen() {
  const { colors } = useTheme();
  const { isResponsable } = useAuth();
  const { listPadding, isMobile } = useBreakpoint();

  // Le responsable et les clients n'apparaissent pas dans "Mon équipe" (le responsable se gère ailleurs, un client n'est pas du staff)
  const fetchAll = useCallback(
    async () => (await usersApi.list()).filter((u: StaffUser) => u.role !== 'responsable' && u.role !== 'client'),
    []
  );

  const {
    items: users,
    loading,
    modalVisible,
    setModalVisible,
    editTarget,
    form,
    setForm,
    saving,
    error,
    confirm,
    hideConfirm,
    openCreate,
    openEdit,
    handleSave,
    handleDelete,
  } = useCrud<StaffUser, FormData>({
    fetchAll,
    createItem: usersApi.create,
    updateItem: usersApi.update,
    deleteItem: usersApi.delete,
    emptyForm: EMPTY_FORM,
    toPayload: (f) => ({ name: f.name, email: f.email, role: f.role }),
    itemToForm: (u) => ({ name: u.name, email: u.email, role: u.role }),
    validate: (f) => (!f.name || !f.email || !f.role ? 'Tous les champs sont obligatoires.' : null),
    labels: {
      created: 'Collaborateur ajouté.',
      updated: 'Collaborateur modifié.',
      deleted: 'Compte anonymisé.',
      deleteMessage: (u) => `Êtes-vous sûr de vouloir supprimer le compte de ${u.name} ? Il sera anonymisé.`,
    },
  });

  const styles = makeStyles(colors, isMobile);

  return (
    <View style={styles.container}>
      <AppHeader
        title="Mon équipe"
        right={isResponsable ? (
          <TouchableOpacity style={styles.addBtn} onPress={() => openCreate()}>
            <Text style={styles.addBtnText}>+ Ajouter</Text>
          </TouchableOpacity>
        ) : undefined}
      />

      <ScrollView style={[styles.list, { paddingHorizontal: listPadding }]}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : users.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucun collaborateur pour l'instant.</Text>
          </View>
        ) : (
          users.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardLeft}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardInfo}>{item.email}</Text>
                <Text style={[styles.cardInfo, item.pending && styles.pendingBadge]}>
                  {item.role}{item.pending ? ' · en attente' : ''}
                </Text>
              </View>
              {isResponsable && (
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => openEdit(item)} style={styles.editBtn} accessibilityRole="button" accessibilityLabel="Modifier le membre">
                    <Text style={styles.editBtnText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn} accessibilityRole="button" accessibilityLabel="Supprimer le membre">
                    <Text style={styles.deleteBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <ConfirmModal
        visible={!!confirm}
        title={confirm?.title ?? ''}
        message={confirm?.message ?? ''}
        destructive={confirm?.destructive ?? false}
        confirmLabel="Supprimer"
        onConfirm={confirm?.onConfirm ?? (() => {})}
        onCancel={hideConfirm}
      />

      <FormModal
        visible={modalVisible}
        title={editTarget ? 'Modifier le collaborateur' : 'Ajouter un collaborateur'}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        saving={saving}
        error={error}
      >
        <FieldLabel required>Nom</FieldLabel>
        <TextInput
          style={styles.input}
          value={form.name}
          onChangeText={(v) => setForm({ ...form, name: v })}
          placeholder="Prénom Nom"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Nom (requis)"
        />

        <FieldLabel required>Email</FieldLabel>
        <TextInput
          style={styles.input}
          value={form.email}
          onChangeText={(v) => setForm({ ...form, email: v })}
          placeholder="email@exemple.com"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          accessibilityLabel="Email (requis)"
        />

        <FieldLabel required>Rôle</FieldLabel>
        <Dropdown
          items={ASSIGNABLE_ROLES}
          value={form.role}
          onChange={(v) => setForm({ ...form, role: v })}
          placeholder="Choisir un rôle"
        />
      </FormModal>
    </View>
  );
}

function makeStyles(colors: any, isMobile: boolean) {
  return StyleSheet.create({
    ...makeCommonStyles(colors, isMobile),
    list: { width: isMobile ? '100%' : '74%', margin: 'auto' },
    cardLeft: { flex: 1, gap: 4 },
    cardInfo: { fontSize: 12, color: colors.textSecondary },
    pendingBadge: { color: colors.textMuted, fontStyle: 'italic' },
  });
}
