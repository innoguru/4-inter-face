import React, { useState } from "react";
import { ScrollView, Text, View, TextInput, StyleSheet, Pressable, Modal } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { useColors } from "@/hooks/use-colors";
import type { KnowledgeEntity, KnowledgeSlot } from "@/lib/store";

const ENTITY_ICONS: Record<KnowledgeEntity, string> = {
  Customer: "👤",
  Market: "🌍",
  Product: "📦",
  GTM: "🚀",
  Business: "💼",
};

const ENTITY_COLORS: Record<KnowledgeEntity, string> = {
  Customer: "#FF6B6B",
  Market: "#00D2D3",
  Product: "#6C5CE7",
  GTM: "#00B894",
  Business: "#FDCB6E",
};

export default function KnowledgeScreen() {
  const { state, dispatch } = useApp();
  const colors = useColors();
  const [selectedEntity, setSelectedEntity] = useState<KnowledgeEntity | null>(null);
  const [editingSlot, setEditingSlot] = useState<{ entity: KnowledgeEntity; idx: number; content: string } | null>(null);

  const filledSlots = state.knowledge.reduce((acc, e) => acc + e.slots.filter(s => s !== null).length, 0);
  const totalSlots = state.knowledge.length * 4;

  return (
    <ScreenContainer className="px-4 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Knowledge Base</Text>
        <Text style={[styles.pageSubtitle, { color: colors.muted }]}>
          Auto-captured insights from your Four Fits journey
        </Text>

        {/* Progress */}
        <View style={[styles.progressCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.progressRow}>
            <Text style={[styles.progressLabel, { color: colors.muted }]}>Knowledge Slots Filled</Text>
            <Text style={[styles.progressValue, { color: colors.primary }]}>{filledSlots}/{totalSlots}</Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { width: `${(filledSlots / totalSlots) * 100}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.progressHint, { color: colors.muted }]}>
            Update your Four Fits parameters to auto-capture knowledge chunks
          </Text>
        </View>

        {/* Entity Cards */}
        {state.knowledge.map(entityData => {
          const entityColor = ENTITY_COLORS[entityData.entity];
          const icon = ENTITY_ICONS[entityData.entity];
          const filled = entityData.slots.filter(s => s !== null).length;
          const isExpanded = selectedEntity === entityData.entity;

          return (
            <View key={entityData.entity}>
              <Pressable
                onPress={() => setSelectedEntity(isExpanded ? null : entityData.entity)}
                style={({ pressed }) => [
                  styles.entityCard,
                  { backgroundColor: entityColor + "10", borderColor: entityColor + "30", opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <View style={styles.entityHeader}>
                  <Text style={styles.entityIcon}>{icon}</Text>
                  <View style={styles.entityInfo}>
                    <Text style={[styles.entityName, { color: colors.foreground }]}>{entityData.entity}</Text>
                    <Text style={[styles.entitySlots, { color: colors.muted }]}>{filled}/4 slots filled</Text>
                  </View>
                  <View style={styles.slotDots}>
                    {entityData.slots.map((slot, i) => (
                      <View
                        key={i}
                        style={[
                          styles.slotDot,
                          { backgroundColor: slot ? entityColor : colors.border },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={{ color: entityColor, fontSize: 16, marginLeft: 8 }}>
                    {isExpanded ? "▲" : "▼"}
                  </Text>
                </View>
              </Pressable>

              {isExpanded && (
                <View style={[styles.slotsContainer, { borderColor: entityColor + "30" }]}>
                  {entityData.slots.map((slot, idx) => (
                    <View key={idx} style={[styles.slotCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                      <View style={styles.slotHeader}>
                        <Text style={[styles.slotLabel, { color: entityColor }]}>Slot {idx + 1}</Text>
                        {slot && (
                          <Text style={[styles.slotTime, { color: colors.muted }]}>
                            {new Date(slot.updatedAt).toLocaleDateString()}
                          </Text>
                        )}
                      </View>
                      {slot ? (
                        <>
                          <Text style={[styles.slotContent, { color: colors.foreground }]} numberOfLines={4}>
                            {slot.content}
                          </Text>
                          <View style={styles.slotActions}>
                            <Text style={[styles.slotSource, { color: colors.muted }]}>Source: {slot.source}</Text>
                            <Pressable
                              onPress={() => setEditingSlot({ entity: entityData.entity, idx, content: slot.content })}
                              style={({ pressed }) => [styles.editBtn, { opacity: pressed ? 0.7 : 1 }]}
                            >
                              <Text style={[styles.editBtnText, { color: colors.primary }]}>Edit</Text>
                            </Pressable>
                          </View>
                        </>
                      ) : (
                        <Pressable
                          onPress={() => setEditingSlot({ entity: entityData.entity, idx, content: "" })}
                          style={({ pressed }) => [styles.emptySlot, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                        >
                          <Text style={[styles.emptyText, { color: colors.muted }]}>+ Add knowledge manually</Text>
                        </Pressable>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={editingSlot !== null} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {editingSlot ? `${editingSlot.entity} — Slot ${editingSlot.idx + 1}` : ""}
            </Text>
            <TextInput
              style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border }]}
              value={editingSlot?.content ?? ""}
              onChangeText={text => editingSlot && setEditingSlot({ ...editingSlot, content: text })}
              multiline
              placeholder="Enter knowledge content (up to 2000 characters)..."
              placeholderTextColor={colors.muted}
              maxLength={2000}
            />
            <Text style={[styles.charCount, { color: colors.muted }]}>
              {editingSlot?.content.length ?? 0}/2000
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setEditingSlot(null)}
                style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.foreground }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (editingSlot) {
                    dispatch({
                      type: "EDIT_KNOWLEDGE_SLOT",
                      payload: { entity: editingSlot.entity, slotIdx: editingSlot.idx, content: editingSlot.content },
                    });
                    setEditingSlot(null);
                  }
                }}
                style={({ pressed }) => [styles.modalBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}
              >
                <Text style={[styles.modalBtnText, { color: "#fff" }]}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 24, fontWeight: "800", marginBottom: 2 },
  pageSubtitle: { fontSize: 13, marginBottom: 16 },
  progressCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 16 },
  progressRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressLabel: { fontSize: 13, fontWeight: "600" },
  progressValue: { fontSize: 15, fontWeight: "800" },
  progressBar: { height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 6 },
  progressFill: { height: 6, borderRadius: 3 },
  progressHint: { fontSize: 11, fontStyle: "italic" },
  entityCard: { borderRadius: 12, padding: 14, borderWidth: 1, marginBottom: 4 },
  entityHeader: { flexDirection: "row", alignItems: "center" },
  entityIcon: { fontSize: 28, marginRight: 12 },
  entityInfo: { flex: 1 },
  entityName: { fontSize: 16, fontWeight: "700" },
  entitySlots: { fontSize: 12, marginTop: 2 },
  slotDots: { flexDirection: "row", gap: 4 },
  slotDot: { width: 10, height: 10, borderRadius: 5 },
  slotsContainer: { borderWidth: 1, borderTopWidth: 0, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, padding: 10, marginBottom: 8 },
  slotCard: { borderRadius: 10, padding: 12, borderWidth: 1, marginBottom: 8 },
  slotHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  slotLabel: { fontSize: 13, fontWeight: "700" },
  slotTime: { fontSize: 11 },
  slotContent: { fontSize: 12, lineHeight: 18 },
  slotActions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  slotSource: { fontSize: 10 },
  editBtn: { paddingHorizontal: 12, paddingVertical: 4 },
  editBtnText: { fontSize: 12, fontWeight: "700" },
  emptySlot: { borderWidth: 1, borderStyle: "dashed", borderRadius: 8, padding: 16, alignItems: "center" },
  emptyText: { fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "70%" },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  modalInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14, minHeight: 150, textAlignVertical: "top" },
  charCount: { fontSize: 11, textAlign: "right", marginTop: 4 },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 16 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalBtnText: { fontSize: 15, fontWeight: "700" },
});
