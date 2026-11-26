import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import type { Animal } from '../types';
import { normalize } from '../utils/normalizeText';

type Props = {
  animals: Animal[];
  value: string; // id de l'animal sélectionné
  onChange: (id: string) => void;
};

// Choix de l'animal pour une consultation : recherche par nom/espèce/race/propriétaire plutôt qu'un
// dropdown, pour rester utilisable même avec beaucoup d'animaux (cf. onglet Animaux et son SearchBar).
export default function AnimalSearchSelect({ animals, value, onChange }: Props) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const styles = makeStyles(colors);

  const selected = value ? animals.find((a) => a.id === value) : undefined;

  if (selected) {
    return (
      <View style={[styles.selected, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <View>
          <Text style={{ fontSize: 15, color: colors.textPrimary, fontWeight: '600' }}>
            {selected.nom} ({selected.espece})
          </Text>
          {selected.proprietaire && (
            <Text style={{ fontSize: 12, color: colors.textMuted }}>{selected.proprietaire.prenom} {selected.proprietaire.nom}</Text>
          )}
        </View>
        <TouchableOpacity onPress={() => { setQuery(''); onChange(''); }} accessibilityRole="button" accessibilityLabel="Changer d'animal">
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>Changer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const q = normalize(query);
  const matches = q.length >= 1
    ? animals.filter((a) => {
        const ownerName = a.proprietaire ? `${a.proprietaire.prenom} ${a.proprietaire.nom}` : '';
        return (
          normalize(a.nom).includes(q) ||
          normalize(a.espece).includes(q) ||
          (a.race && normalize(a.race).includes(q)) ||
          normalize(ownerName).includes(q)
        );
      }).slice(0, 8)
    : [];

  return (
    <View>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Rechercher un animal (nom, espèce, propriétaire...)"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Rechercher un animal"
      />

      {q.length >= 1 && (
        matches.length > 0 ? (
          <View style={[styles.results, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <ScrollView bounces={false} style={{ maxHeight: 260 }}>
              {matches.map((a) => (
                <TouchableOpacity
                  key={a.id}
                  style={[styles.resultItem, { borderBottomColor: colors.border }]}
                  onPress={() => { setQuery(''); onChange(a.id); }}
                >
                  <Text style={{ fontSize: 14, color: colors.textPrimary }}>{a.nom} ({a.espece})</Text>
                  {a.proprietaire && (
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>{a.proprietaire.prenom} {a.proprietaire.nom}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 6 }}>Aucun animal trouvé.</Text>
        )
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
