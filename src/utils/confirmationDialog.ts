/**
 * Simple utility to show confirmation dialogs
 * This is a simpler alternative to using the hook
 * 
 * Usage example:
 * 
 * const [showDeleteDialog, setShowDeleteDialog] = useState(false);
 * 
 * <ConfirmationDialog
 *   visible={showDeleteDialog}
 *   onClose={() => setShowDeleteDialog(false)}
 *   onConfirm={async () => {
 *     await deleteItem();
 *     setShowDeleteDialog(false);
 *     showSuccessToast('Item deleted');
 *   }}
 *   title="Delete Item"
 *   message="Are you sure you want to delete this item?"
 *   variant="danger"
 * />
 */

export {};

