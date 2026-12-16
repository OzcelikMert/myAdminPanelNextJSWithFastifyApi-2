import { IPermissionGroup } from 'types/constants/permissionGroups';
import { permissions } from '@constants/permissions';
import { permissionGroups } from '@constants/permissionGroups';
import { IPermission } from 'types/constants/permissions';
import { useAppSelector } from '@redux/hooks';
import { selectTranslation } from '@redux/features/translationSlice';
import ComponentFieldSet from '@components/elements/fieldSet';
import React from 'react';
import { ArrayLibrary } from '@library/variable/array';
import { IUserGetResultService } from 'types/services/user.service';

const PermissionGroup = React.memo(
  (props: IPermissionGroup & { permissions: IPermission[] }) => {
    const t = useAppSelector(selectTranslation);

    return (
      <div className="col-md-12 mt-3">
        <ComponentFieldSet legend={t(props.langKey)}>
          <div className="row">
            {props.permissions.map((permission) => (
              <PermissionItem
                key={`permission-${permission.id}`}
                {...permission}
              />
            ))}
          </div>
        </ComponentFieldSet>
      </div>
    );
  }
);

const PermissionItem = React.memo((props: IPermission) => {
  const t = useAppSelector(selectTranslation);

  return (
    <div className="col-3 mt-2">
      <label className="badge badge-outline-info ms-1 mb-1">
        {t(props.langKey)}
      </label>
    </div>
  );
});

type IComponentProps = {
  userInfo: IUserGetResultService;
};

const ComponentThemeUserProfileCardPermissions = React.memo(
  (props: IComponentProps) => {
    const t = useAppSelector(selectTranslation);

    const foundPermissions = ArrayLibrary.findMulti(permissions, 
      'id',
      props.userInfo.permissions
    );
    let foundPermissionGroups = ArrayLibrary.findMulti(permissionGroups, 
      'id',
      foundPermissions.map((permission) => permission.groupId)
    );
    foundPermissionGroups = foundPermissionGroups.filter(
      (group, index) =>
        ArrayLibrary.indexOfKey(foundPermissionGroups, 'id', group.id) === index
    );

    return (
      <div className="permissions">
        <h6 className="pb-1 border-bottom fw-bold text-end">
          {t('permissions')}
        </h6>
        <div className="row">
          {ArrayLibrary.orderBy(foundPermissionGroups, 'rank', 'asc').map((group) => (
            <PermissionGroup
              key={`permission-group-${group.id}`}
              {...group}
              permissions={ArrayLibrary.findMulti(foundPermissions, 'groupId', group.id)}
            />
          ))}
        </div>
      </div>
    );
  }
);

export default ComponentThemeUserProfileCardPermissions;