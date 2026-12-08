from flask import Blueprint, request, jsonify
from sqlalchemy import or_, asc
from extensions import db
from model.hr_models import AppMenu, RoleMenuPermission, Role, User

appMenu_bp = Blueprint('app_menu', __name__)


@appMenu_bp.teardown_request
def teardown_request(exception=None):
    try:
        db.session.remove()
    except Exception:
        pass


def _serialize_menu(m, parent_map):
    return {
        'id': m.id,
        'title': m.title,
        'path': m.path,
        'icon': m.icon,
        'group_no': m.group_no if m.group_no is not None else 1,
        'parent_id': m.parent_id,
        'parent_title': parent_map.get(m.parent_id),
        'order_no': m.order_no if m.order_no is not None else 0,
        'created_at': m.created_at.isoformat() if hasattr(m, 'created_at') and m.created_at else None,
    }

# =============================================================================
# 1. GET ALL APP MENUS (FLAT + PARENT OPTIONS)
# =============================================================================
@appMenu_bp.route('/api/app-menus', methods=['GET'])
def get_app_menus():
    try:
        search = request.args.get('search', '', type=str).strip()
        group_no = request.args.get('group_no', '', type=str).strip()
        page = request.args.get('page', 1, type=int)
        page_size = request.args.get('pageSize', 20, type=int)

        all_menus = AppMenu.query.order_by(
            asc(AppMenu.group_no),
            asc(AppMenu.order_no),
            asc(AppMenu.id)
        ).all()
        parent_map = {m.id: m.title for m in all_menus}

        query = AppMenu.query
        if search:
            query = query.filter(
                or_(
                    AppMenu.title.ilike(f"%{search}%"),
                    AppMenu.path.ilike(f"%{search}%"),
                    AppMenu.icon.ilike(f"%{search}%")
                )
            )
        if group_no:
            try:
                query = query.filter(AppMenu.group_no == int(group_no))
            except ValueError:
                pass

        query = query.order_by(
            asc(AppMenu.group_no),
            asc(AppMenu.order_no),
            asc(AppMenu.id)
        )

        pagination = query.paginate(page=page, per_page=page_size, error_out=False)
        items = [_serialize_menu(m, parent_map) for m in pagination.items]

        parent_options = [
            {
                'id': m.id,
                'title': m.title,
                'path': m.path,
                'group_no': m.group_no if m.group_no is not None else 1,
            }
            for m in all_menus
        ]

        return jsonify({
            'success': True,
            'data': {
                'menus': items,
                'parent_options': parent_options,
                'pagination': {
                    'total_item': pagination.total,
                    'total_page': pagination.pages or 1,
                    'current_page': page,
                    'page_size': page_size,
                }
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        db.session.close()


# =============================================================================
# 2. CREATE APP MENU
# =============================================================================
@appMenu_bp.route('/api/app-menus', methods=['POST'])
def create_app_menu():
    data = request.json or {}
    title = (data.get('title') or '').strip()
    path_val = (data.get('path') or '').strip()
    icon_val = (data.get('icon') or '').strip()
    parent_id = data.get('parent_id')

    if not title:
        return jsonify({'success': False, 'message': 'Title menu wajib diisi.'}), 400

    try:
        group_no = int(data.get('group_no', 1))
    except (TypeError, ValueError):
        group_no = 1

    try:
        order_no = int(data.get('order_no', 0))
    except (TypeError, ValueError):
        order_no = 0

    clean_parent_id = int(parent_id) if parent_id not in (None, '', 'null') else None
    clean_path = path_val if path_val else None
    clean_icon = icon_val if icon_val else None

    try:
        if clean_parent_id is not None:
            parent_obj = AppMenu.query.get(clean_parent_id)
            if not parent_obj:
                return jsonify({'success': False, 'message': 'Parent menu tidak ditemukan.'}), 404

        new_menu = AppMenu(
            title=title,
            path=clean_path,
            icon=clean_icon,
            group_no=group_no,
            parent_id=clean_parent_id,
            order_no=order_no
        )
        db.session.add(new_menu)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': f'Menu "{title}" berhasil ditambahkan.',
            'data': {'id': new_menu.id, 'title': new_menu.title}
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': f'Gagal menambah menu: {str(e)}'}), 500
    finally:
        db.session.close()


# =============================================================================
# 3. UPDATE APP MENU
# =============================================================================
@appMenu_bp.route('/api/app-menus/<int:menu_id>', methods=['PUT'])
def update_app_menu(menu_id):
    data = request.json or {}
    title = (data.get('title') or '').strip()
    path_val = (data.get('path') or '').strip()
    icon_val = (data.get('icon') or '').strip()
    parent_id = data.get('parent_id')

    if not title:
        return jsonify({'success': False, 'message': 'Title menu wajib diisi.'}), 400

    try:
        order_no = int(data.get('order_no', 0))
    except (TypeError, ValueError):
        order_no = 0

    try:
        group_no = int(data.get('group_no', 1))
    except (TypeError, ValueError):
        group_no = 1

    clean_parent_id = int(parent_id) if parent_id not in (None, '', 'null') else None
    if clean_parent_id == menu_id:
        return jsonify({'success': False, 'message': 'Parent menu tidak boleh merujuk ke dirinya sendiri.'}), 400

    try:
        menu = AppMenu.query.get(menu_id)
        if not menu:
            return jsonify({'success': False, 'message': 'Menu tidak ditemukan.'}), 404

        if clean_parent_id is not None:
            parent_obj = AppMenu.query.get(clean_parent_id)
            if not parent_obj:
                return jsonify({'success': False, 'message': 'Parent menu tidak ditemukan.'}), 404

        menu.title = title
        menu.path = path_val if path_val else None
        menu.icon = icon_val if icon_val else None
        menu.group_no = group_no
        menu.parent_id = clean_parent_id
        menu.order_no = order_no

        db.session.commit()
        return jsonify({
            'success': True,
            'message': f'Menu "{title}" berhasil diperbarui.'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': f'Gagal memperbarui menu: {str(e)}'}), 500
    finally:
        db.session.close()


# =============================================================================
# 4. DELETE APP MENU
# =============================================================================
@appMenu_bp.route('/api/app-menus/<int:menu_id>', methods=['DELETE'])
def delete_app_menu(menu_id):
    try:
        menu = AppMenu.query.get(menu_id)
        if not menu:
            return jsonify({'success': False, 'message': 'Menu tidak ditemukan.'}), 404

        child_count = AppMenu.query.filter_by(parent_id=menu_id).count()
        if child_count > 0:
            return jsonify({
                'success': False,
                'message': f'Menu "{menu.title}" masih memiliki {child_count} sub-menu. Pindahkan atau hapus sub-menu terlebih dahulu.'
            }), 400

        RoleMenuPermission.query.filter_by(menu_id=menu_id).delete()
        menu_title = menu.title
        db.session.delete(menu)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': f'Menu "{menu_title}" berhasil dihapus.'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': f'Gagal menghapus menu: {str(e)}'}), 500
    finally:
        db.session.close()