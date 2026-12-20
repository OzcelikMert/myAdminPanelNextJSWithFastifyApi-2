import React from 'react';
import { useAppSelector } from '@redux/hooks';
import { selectTranslation } from '@redux/features/translationSlice';
import { IPageDashboardState } from '@pages/dashboard';
import WorldMap, { ISOCode } from 'react-svg-worldmap';
import ComponentChartArea from '@components/elements/charts/area';

type IComponentProps = {
  viewsWithStatistics: IPageDashboardState['viewsWithStatistics'];
  worldMapSize: IPageDashboardState['worldMapSize'];
  setWorldMapSize: (size: IPageDashboardState['worldMapSize']) => void;
};

const worldMapSizeMap: Record<IPageDashboardState['worldMapSize'], number | 'responsive'> = {
  lg: 'responsive',
  xl: 640,
  xxl: 1200,
};

const ComponentPageDashboardReportTwo = React.memo((props: IComponentProps) => {
  const t = useAppSelector(selectTranslation);

  return (
    <div className="row">
      <div className="col-md-7 grid-margin stretch-card">
        <div className="card">
          <div className="card-body">
            <div className="clearfix mb-4">
              <h4 className="card-title float-start">
                {t('weeklyVisitorsStatistics')}
              </h4>
            </div>
            <div className="chart-container">
              <ComponentChartArea
                toolTipLabel={t('visitors')}
                data={props.viewsWithStatistics.day.map((view) => view.total)}
                labels={props.viewsWithStatistics.day.map((view) => view._id)}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-5 grid-margin stretch-card">
        <div className="card">
          <div className="card-body d-flex flex-column">
            <h4 className="card-title">
              {t('weeklyVisitorsStatistics')} ({t('worldMap')})
            </h4>
            <div className="row d-none d-lg-block">
              <div className="col-md-12 text-end">
                <button
                  className="btn btn-gradient-success btn-sm"
                  onClick={() =>
                    props.setWorldMapSize(
                      props.worldMapSize == 'xl' ? 'xxl' : 'xl'
                    )
                  }
                >
                  <i className="fa fa-search-plus"></i>
                </button>
                <button
                  className="btn btn-gradient-danger btn-sm"
                  onClick={() =>
                    props.setWorldMapSize(
                      props.worldMapSize == 'xxl' ? 'xl' : 'lg'
                    )
                  }
                >
                  <i className="fa fa-search-minus"></i>
                </button>
              </div>
            </div>
            <div className="position-relative flex-grow-1" style={{ minHeight: '220px' }}>
              <div
                className={`position-absolute top-0 start-0 end-0 bottom-0 ${
                  props.worldMapSize === 'lg' ? 'overflow-hidden' : 'overflow-auto'
                }`}
              >
                <WorldMap
                  color="#b66dff"
                  borderColor="var(--theme-worldmap-stroke-bg)"
                  frameColor="red"
                  strokeOpacity={0.4}
                  backgroundColor="var(--theme-bg)"
                  value-suffix="people"
                  size={worldMapSizeMap[props.worldMapSize]}
                  data={props.viewsWithStatistics.country.map((view) => ({
                    country: (
                      view._id || window.navigator.language.slice(3)
                    ).toLowerCase() as ISOCode,
                    value: view.total,
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ComponentPageDashboardReportTwo;
