import React, { useReducer, useState } from 'react';
import { TableColumn } from 'react-data-table-component';
import Swal from 'sweetalert2';
import { IUserGetResultService } from 'types/services/user.service';
import ComponentThemeUserProfileCard from '@components/theme/modal/userProfileCard';
import { UserService } from '@services/user.service';
import ComponentDataTable from '@components/elements/table/dataTable';
import Image from 'next/image';
import ComponentThemeBadgeStatus from '@components/theme/badge/status';
import ComponentThemeBadgeUserRole from '@components/theme/badge/userRole';
import { UserRoleId, userRoles } from '@constants/userRoles';
import { PermissionUtil } from '@utils/permission.util';
import { UserEndPointPermission } from '@constants/endPointPermissions/user.endPoint.permission';
import { EndPoints } from '@constants/endPoints';
import { ImageSourceUtil } from '@utils/imageSource.util';
import { status } from '@constants/status';
import ComponentTableUpdatedBy from '@components/elements/table/updatedBy';
import { RouteUtil } from '@utils/route.util';
import { useRouter } from 'next/router';
import { useAppDispatch, useAppSelector } from '@redux/hooks';
import { selectTranslation } from '@redux/features/translationSlice';
import { setBreadCrumbState } from '@redux/features/breadCrumbSlice';
import { SortUtil } from '@utils/sort.util';
import { setIsPageLoadingState } from '@redux/features/pageSlice';
import { useDidMount, useEffectAfterDidMount } from '@library/react/hooks';
import { IActionWithPayload } from 'types/hooks';
import { useToast } from '@hooks/toast';
import { ArrayLibrary } from '@library/variable/array';

type IPageState = {
  items: IUserGetResultService[];
  isShowItemModal: boolean;
  selectedItemId: string;
};

const initialState: IPageState = {
  items: [],
  isShowItemModal: false,
  selectedItemId: '',
};

enum ActionTypes {
  SET_ITEMS,
  SET_IS_SHOW_ITEM_MODAL,
  SET_SELECTED_ITEM_ID,
}

type IAction =
  | IActionWithPayload<ActionTypes.SET_ITEMS, IPageState['items']>
  | IActionWithPayload<
      ActionTypes.SET_IS_SHOW_ITEM_MODAL,
      IPageState['isShowItemModal']
    >
  | IActionWithPayload<
      ActionTypes.SET_SELECTED_ITEM_ID,
      IPageState['selectedItemId']
    >;

const reducer = (state: IPageState, action: IAction): IPageState => {
  switch (action.type) {
    case ActionTypes.SET_ITEMS:
      return { ...state, items: action.payload };
    case ActionTypes.SET_IS_SHOW_ITEM_MODAL:
      return { ...state, isShowItemModal: action.payload };
    case ActionTypes.SET_SELECTED_ITEM_ID:
      return { ...state, selectedItemId: action.payload };
    default:
      return state;
  }
};

export default function PageUserList() {
  const abortControllerRef = React.useRef(new AbortController());

  const router = useRouter();
  const t = useAppSelector(selectTranslation);
  const appDispatch = useAppDispatch();
  const isPageLoading = useAppSelector((state) => state.pageState.isLoading);
  const sessionAuth = useAppSelector((state) => state.sessionState.auth);

  const [state, dispatch] = useReducer(reducer, initialState);
  const { showToast, hideToast } = useToast();
  const [isPageLoaded, setIsPageLoaded] = useState(false);

  useDidMount(() => {
    init();
    return () => {
      abortControllerRef.current.abort();
    };
  });

  useEffectAfterDidMount(() => {
    if (isPageLoaded) {
      appDispatch(setIsPageLoadingState(false));
    }
  }, [isPageLoaded]);

  const init = async () => {
    if (isPageLoaded) {
      setIsPageLoaded(false);
    }
    if (
      await PermissionUtil.checkAndRedirect({
        router,
        sessionAuth,
        t,
        minPermission: UserEndPointPermission.GET,
        showToast,
      })
    ) {
      setPageTitle();
      await getItems();
      setIsPageLoaded(true);
    }
  };

  const setPageTitle = () => {
    appDispatch(
      setBreadCrumbState([
        {
          title: t('users'),
        },
        {
          title: t('list'),
        },
      ])
    );
  };

  const getItems = async () => {
    const result = await UserService.getMany(
      {},
      abortControllerRef.current.signal
    );
    if (result.status && result.data) {
      const items = ArrayLibrary.orderBy(result.data, 'roleId', 'desc');
      dispatch({
        type: ActionTypes.SET_ITEMS,
        payload: items.filter(
          (item) =>
            item.roleId != UserRoleId.SuperAdmin ||
            item._id != sessionAuth?.user.userId
        ),
      });
    }
  };

  const onDelete = async (userId: string) => {
    const item = ArrayLibrary.findSingle(state.items, '_id', userId);
    if (item) {
      const result = await Swal.fire({
        title: t('deleteAction'),
        html: t('deleteItemQuestionWithItemName', [item.name]),
        confirmButtonText: t('yes'),
        cancelButtonText: t('no'),
        icon: 'question',
        showCancelButton: true,
      });
      if (result.isConfirmed) {
        const loadingToast = showToast({
          content: t('deleting'),
          type: 'loading',
        });

        const serviceResult = await UserService.deleteWithId(
          { _id: userId },
          abortControllerRef.current.signal
        );
        hideToast(loadingToast);
        if (serviceResult.status) {
          dispatch({
            type: ActionTypes.SET_ITEMS,
            payload: state.items.filter((item) => userId !== item._id),
          });
          showToast({
            type: 'success',
            title: t('successful'),
            content: t('itemDeleted'),
          });
        }
      }
    }
  };

  const onViewUser = (userId: string) => {
    dispatch({ type: ActionTypes.SET_SELECTED_ITEM_ID, payload: userId });
    dispatch({ type: ActionTypes.SET_IS_SHOW_ITEM_MODAL, payload: true });
  };

  const navigatePage = (type: 'edit', itemId = '') => {
    const path = EndPoints.USER_WITH.EDIT(itemId);
    RouteUtil.change({ router, path });
  };

  const getTableColumns = (): TableColumn<IPageState['items'][0]>[] => {
    return [
      {
        name: t('image'),
        width: '105px',
        cell: (row) => (
          <div className="image mt-2 mb-2">
            <Image
              src={ImageSourceUtil.getUploadedImageSrc(row.image)}
              alt={row.name}
              width={75}
              height={75}
              className="img-fluid"
            />
            <span
              className={`availability-status ${row.isOnline ? 'online' : 'offline'}`}
            ></span>
          </div>
        ),
      },
      {
        name: t('name'),
        selector: (row) => row.name,
        sortable: true,
        cell: (row) => <b>{row.name}</b>,
      },
      {
        id: 'userRole',
        name: t('role'),
        selector: (row) => ArrayLibrary.findSingle(userRoles, 'id', row.roleId)?.rank ?? 0,
        sortable: true,
        cell: (row) => <ComponentThemeBadgeUserRole userRoleId={row.roleId} />,
      },
      {
        name: t('updatedBy'),
        sortable: true,
        cell: (row) => (
          <ComponentTableUpdatedBy
            name={row.lastAuthorId?.name || ''}
            updatedAt={row.updatedAt || ''}
          />
        ),
      },
      {
        name: t('status'),
        selector: (row) => ArrayLibrary.findSingle(status, 'id', row.statusId)?.rank ?? 0,
        sortable: true,
        cell: (row) => <ComponentThemeBadgeStatus statusId={row.statusId} />,
      },
      {
        name: t('createdDate'),
        sortable: true,
        selector: (row) => new Date(row.createdAt || '').toLocaleDateString(),
        sortFunction: (a, b) => SortUtil.sortByDate(a.createdAt, b.createdAt),
        cell: (row) => (
          <ComponentTableUpdatedBy
            name={row.authorId?.name || ''}
            updatedAt={row.createdAt || ''}
          />
        ),
      },
      {
        name: '',
        width: '70px',
        cell: (row) => (
          <button
            onClick={() => onViewUser(row._id)}
            className="btn btn-gradient-info"
          >
            <i className="mdi mdi-eye"></i>
          </button>
        ),
      },
      PermissionUtil.check(sessionAuth!, UserEndPointPermission.UPDATE)
        ? {
            name: '',
            button: true,
            width: '70px',
            cell: (row) => {
              const sessionUserRole = ArrayLibrary.findSingle(userRoles, 
                'id',
                sessionAuth?.user.roleId
              );
              const rowUserRole = ArrayLibrary.findSingle(userRoles, 'id', row.roleId);
              return sessionUserRole &&
                rowUserRole &&
                rowUserRole.rank < sessionUserRole.rank ? (
                <button
                  onClick={() => navigatePage('edit', row._id)}
                  className="btn btn-gradient-warning"
                >
                  <i className="fa fa-pencil-square-o"></i>
                </button>
              ) : null;
            },
          }
        : {},
      PermissionUtil.check(sessionAuth!, UserEndPointPermission.DELETE)
        ? {
            name: '',
            button: true,
            width: '70px',
            cell: (row) => {
              const sessionUserRole = ArrayLibrary.findSingle(userRoles, 
                'id',
                sessionAuth?.user.roleId
              );
              const rowUserRole = ArrayLibrary.findSingle(userRoles, 'id', row.roleId);
              return sessionUserRole &&
                rowUserRole &&
                rowUserRole.rank < sessionUserRole.rank ? (
                <button
                  onClick={() => onDelete(row._id)}
                  className="btn btn-gradient-danger"
                >
                  <i className="mdi mdi-trash-can-outline"></i>
                </button>
              ) : null;
            },
          }
        : {},
    ];
  };

  const selectedItem = ArrayLibrary.findSingle(state.items, '_id', state.selectedItemId);

  return isPageLoading ? null : (
    <div className="page-user">
      {selectedItem ? (
        <ComponentThemeUserProfileCard
          onClose={() => {
            dispatch({
              type: ActionTypes.SET_IS_SHOW_ITEM_MODAL,
              payload: false,
            });
          }}
          isShow={state.isShowItemModal}
          userInfo={selectedItem}
        />
      ) : null}
      <div className="grid-margin stretch-card">
        <div className="card">
          <div className="card-body">
            <div className="table-user">
              <ComponentDataTable
                columns={getTableColumns()}
                data={state.items}
                i18={{
                  search: t('search'),
                  noRecords: t('noRecords'),
                }}
                isSearchable={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}