import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import FieldLabel from './FieldLabel';
import type { Owner } from '../types';
import { normalize } from '../utils/normalizeText';

// Valeur portée par le formulaire parent (cf. animaux.tsx) :
// - un propriétaire existant sélectionné → proprietaireId rempli, le reste ignoré
// - un nouveau propriétaire en cours de saisie → query (= son nom) + prenom + email
export type OwnerSearchValue = {
  proprietaireId: string;
  query: string;
  prenom: string;
  email: string;
};

type Props = {
  owners: Owner[];
  value: OwnerSearchValue;
  onChange: (patch: Partial<OwnerSearchValue>) => void;
};

// Champ propriétaire pour la création d'un animal en clinique : recherche par nom parmi les propriétaires
// déjà chargés (relie par email s'il matche, cf. OwnerApiController::create) ; sinon formulaire minimal
// (prénom + email) pour en créer un nouveau — le nom tapé dans la recherche sert de nom du nouvel Owner.
export default function OwnerSearchSelect({ owners, value, onChange }: Props) {
  const { colors } = useTheme();
  const [showNewFields, setShowNewFields] = useState(false);
  const styles = makeStyles(colors);

  const selected = value.proprietaireId
    ? owners.find((o) => o.id === value.proprietaireId)
    : undefined;

  const reset = () => {
    setShowNewFields(false);
    onChange({ proprietaireId: '', query: '', prenom: '', email: '' });
  };

  // ── Propriétaire déjà sélectionné ────────────────────────────────────────
  if (selected) {
    return (
      <View style={[styles.selected, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <View>
          <Text style={{ fontSize: 15, color: colors.textPrimary, fontWeight: '600' }}>
            {selected.prenom} {selected.nom}
          </Text>
          {selected.email ? <Text style={{ fontSize: 12, color: colors.textMuted }}>{selected.email}</Text> : null}
        </View>
        <TouchableOpacity onPress={reset} accessibilityRole="button" accessibilityLabel="Changer de propriétaire">
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>Changer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const q = normalize(value.query);
  const matches = q.length >= 2
    ? owners.filter((o) => normalize(`${o.prenom} ${o.nom}`).includes(q)).slice(0, 6)
    : [];

  return (
    <View>
      <TextInput
        style={styles.input}
        value={value.query}
        onChangeText={(v) => {
          setShowNewFields(false);
          onChange({ query: v, prenom: '', email: '' });
        }}
        placeholder="Nom du propriétaire"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Rechercher un propriétaire par son nom"
      />

      {matches.length > 0 && (
        <View style={[styles.results, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <ScrollView bounces={false} style={{ maxHeight: 220 }}>
            {matches.map((o) => (
              <TouchableOpacity
                key={o.id}
                style={[styles.resultItem, { borderBottomColor: colors.border }]}
                onPress={() => { setShowNewFields(false); onChange({ proprietaireId: o.id, query: '', prenom: '', email: '' }); }}
              >
                <Text style={{ fontSize: 14, color: colors.textPrimary }}>{o.prenom} {o.nom}</Text>
                {o.email ? <Text style={{ fontSize: 12, color: colors.textMuted }}>{o.email}</Text> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {value.query.trim().length > 0 && !showNewFields && (
        <TouchableOpacity onPress={() => setShowNewFields(true)} style={{ marginTop: 8 }}>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>
            + Nouveau propriétaire « {value.query.trim()} »
          </Text>
        </TouchableOpacity>
      )}

      {showNewFields && (
        <View>
          <FieldLabel required>Prénom du propriétaire</FieldLabel>
          <TextInput
            style={styles.input}
            value={value.prenom}
            onChangeText={(v) => onChange({ prenom: v })}
            placeholder="Prénom"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Prénom du propriétaire (requis)"
          />

          <FieldLabel required>Email du propriétaire</FieldLabel>
          <TextInput
            style={styles.input}
            value={value.email}
            onChangeText={(v) => onChange({ email: v })}
            placeholder="email"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            accessibilityLabel="Email du propriétaire (requis)"
          />
        </View>
      )}
    </View>
  );
}

function makeStyles(colors: any) {
  return StyleSheet.create({
    input: {
      borderWidth: 1, borderColor: colors.border, borderRadius: 10,
      padding: 12, fontSize: 15, color: colors.textPrimary, backgroundColor: colors.surface,
    },
    results: { borderWidth: 1, borderRadius: 10, marginTop: 6, overflow: 'hidden' },
    resultItem: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
    selected: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      borderWidth: 1, borderRadius: 10, padding: 12,
    },
  });
}
