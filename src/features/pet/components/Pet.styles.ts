import { Dimensions, StyleSheet } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
const { width: SCREEN_W } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xs,
    paddingTop: SPACING.xs,
  },
  name: {
    fontSize: 25,
    fontFamily: FONT_FAMILY.titles,
    textTransform: 'uppercase',
    marginTop: SPACING.xs,
  },
  topNeedsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '70%',
  },
  needColumn: {
    alignItems: 'center',
    width: 64,
    marginHorizontal: SPACING.sm,
  },
  needSquare: {
    width: 64,
    height: 64,
    backgroundColor: COLORS.colorBackground,
    borderRadius: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  needFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    bottom: 0,
  },
  headerTop: {
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  topRowNeedsLevel: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  levelBadgeContainer: { alignItems: 'center' },
  levelSubText: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.titles,
    color: '#020202ff',
    marginTop: 6,
  },
  levelCircle: {
    width: 64,
    height: 64,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  levelText: {
    color: '#fff',
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.titles,
    transform: [{ translateY: 4 }],
  },
  levelBgImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 64,
    height: 64,
    resizeMode: 'cover',
  },
  avatarSectionCentered: {
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 0,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  left: { left: SPACING.sm },
  right: { right: SPACING.sm },
  floatingButtonText: {
    color: '#fff',
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.boldText,
  },
  floatingIcon: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  needClip: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  needBgImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    width: 64,
    height: 64,
    resizeMode: 'cover',
  },
  unfilledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  debugTextWrap: {
    position: 'absolute',
    bottom: 2,
    left: 4,
  },
  debugText: {
    color: '#000',
    fontSize: 12,
    fontFamily: FONT_FAMILY.boldText,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.colorBackground,
    borderRadius: 12,
    padding: SPACING.md,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.titles,
    marginBottom: SPACING.sm,
  },
  modalValueText: {
    fontSize: FONT_SIZE.Regular2,
    marginBottom: SPACING.sm,
  },
  modalAdjustRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: SPACING.md,
  },
  modalAdjustButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.colorBackground,
    borderRadius: 8,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    marginHorizontal: SPACING.sm / 2,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  modalButtonText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
  },
  chestButtonIcon: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  petInfoBottom: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    height: 70,
  },
  containerBubble: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    maxWidth: 320,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100000,
    elevation: 100000,
  },
  textBubble: {
    color: '#ffffffff',
    fontSize: 10,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.titles,
  },
    chestButtonWrapper: {
    position: 'absolute',
    left: 16,
    bottom: 1,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  }, 
    chestButtonImage: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  shopButtonWrapper: {
    position: 'absolute',
    right: 16,
    bottom: 1,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  }, 
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  modalCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 },
  crateOuter: {
    borderWidth: 6,
    borderColor: '#3d2b1a',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },

  card: {
    width: Math.min(SCREEN_W - 36, 420),
    backgroundColor: '#e6c89a',
    paddingBottom: 8,
  },

  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
    alignItems: 'center',
  },

  title: {
    fontSize: 20,
    color: '#3d2b1a',
    fontWeight: '700',
    fontFamily: FONT_FAMILY.titles,
  },

  closeHit: { padding: 6 },
  closeX: { fontSize: 16, color: '#3d2b1a', fontWeight: '700' },

  body: {
    paddingHorizontal: 12,
    paddingTop: 6,
  },

  crateTitleWrap: {
    alignItems: 'center',
    marginBottom: 6,
  },

  crateTitleBadge: {
    backgroundColor: '#b07a49',
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#6a4426',
  },

  crateTitleText: {
    color: '#fff7e6',
    fontWeight: '700',
    fontFamily: FONT_FAMILY.titles,
  },

  innerPanel: {
    backgroundColor: '#f3dcb6',
    borderRadius: 8,
    padding: 10,
    borderWidth: 2,
    borderColor: '#9b7a52',
  },

  scroll: {
    paddingBottom: 40,
  },

  item: {
    flexDirection: 'row',
    backgroundColor: '#f4e2c6',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#9b7a52',
  },

  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },

  itemInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4b2f1a',
    fontFamily: FONT_FAMILY.titles,
  },

  itemLevel: {
    fontSize: 13,
    color: '#4b2f1a',
    marginBottom: 8,
  },

  buyButton: {
    backgroundColor: '#FFB800',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },

  buyText: {
    fontWeight: '700',
    color: '#333',
  },
    tabsContainer: { flexDirection: 'row', alignItems: 'center'},

  // tab styles (look like small wooden tabs)
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#cfae81',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#9b7a52',
    minWidth: 78,
    justifyContent: 'center',
    fontFamily: FONT_FAMILY.titles,
  },
  tabActive: {
    backgroundColor: '#f6d8a6',
    borderColor: '#b88f5f',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    fontFamily: FONT_FAMILY.titles,
    elevation: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    minWidth: 78,
    justifyContent: 'center',
  },
  tabIcon: { width: 18, height: 18, marginRight: 6, resizeMode: 'contain' },
  tabText: { color: '#4b2f1a', fontWeight: '600', fontFamily: FONT_FAMILY.titles },
  // Active tab keeps same font; only color changes
  tabTextActive: { color: '#3a230f', fontWeight: '600', fontFamily: FONT_FAMILY.titles },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 6,
  },
  placeholder: { paddingVertical: 18, alignItems: 'center' },
  placeholderTitle: { fontSize: 16, fontWeight: '700', color: '#4b2f1a', marginBottom: 6 },
  placeholderText: { color: '#4b2f1a', textAlign: 'center', paddingHorizontal: 6 },
  grid: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    padding: 4,
    borderRadius: 6,
    flex: 1,
  },
  innerContent: {
    flex: 1,
  },
  savedButton: {
    position: 'absolute',
    top: 80,
    left: SPACING.md * 3,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  savedButtonIcon: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
});

export default styles;
