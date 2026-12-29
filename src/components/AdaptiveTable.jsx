import { useTranslations } from 'use-intl';
import { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import { Table } from '@arco-design/web-react';
import useMediaQuery from './useMediaQuery';
import styles from './AdaptiveTable.module.css';

const TableHeader = forwardRef(function TableHeader(props, ref) {
  return <div {...props} ref={ref} data-table-header />;
});

const TableBody = forwardRef(function TableBody({ style, ...props }, ref) {
  const t = useTranslations();
  return (
    <div
      {...props}
      ref={ref}
      data-table-body
      tabIndex={0}
      role="region"
      aria-label={t('common.tableBody')}
      style={{ ...style, height: style?.maxHeight, overscrollBehavior: 'contain' }}
    />
  );
});

// Stable definitions keep Arco from remounting the scroll nodes during updates.
const tableComponents = {
  header: { wrapper: TableHeader },
  body: { wrapper: TableBody },
};

export default function AdaptiveTable({
  columns,
  data = [],
  scroll,
  pagination,
  onChange,
  minBodyHeight = 180,
  ...tableProps
}) {
  const frameRef = useRef(null);
  const [paginationElement, setPaginationElement] = useState(null);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const currentPage = pagination?.current;
  const pageSize = pagination?.pageSize;
  const [dimensions, setDimensions] = useState({
    body: minBodyHeight,
    chrome: 0,
    width: 0,
  });

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const header = frame.querySelector('[data-table-header]');
    const footer = paginationElement;
    let animationFrame;

    function measureTable() {
      // Arco compensates for the header's native scrollbar with a negative margin.
      const headerMargin = header ? parseFloat(getComputedStyle(header).marginBottom) || 0 : 0;
      const chrome =
        (header?.getBoundingClientRect().height || 0) + headerMargin + (footer?.offsetHeight || 0);
      const body = Math.max(minBodyHeight, Math.floor(frame.clientHeight - chrome));
      const width = frame.clientWidth;
      setDimensions((previous) =>
        previous.body === body && previous.chrome === chrome && previous.width === width
          ? previous
          : { body, chrome, width },
      );
    }

    function scheduleMeasure() {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(measureTable);
    }

    const observer = new ResizeObserver(scheduleMeasure);
    [frame, header, footer].filter(Boolean).forEach((element) => observer.observe(element));
    measureTable();
    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [minBodyHeight, paginationElement]);

  useLayoutEffect(() => {
    frameRef.current?.querySelector('[data-table-body]')?.scrollTo({ top: 0 });
  }, [currentPage, pageSize]);

  // Leave enough space between pinned columns to read each scrolling column in full.
  const fixedWidth = columns.reduce((sum, column) => sum + (column.fixed ? column.width : 0), 0);
  const canPin =
    !isMobile &&
    !columns.some((column) => !column.fixed && column.width > dimensions.width - fixedWidth);
  const paginationProps =
    pagination === false
      ? false
      : {
          ...pagination,
          ...(dimensions.width < 480 ? { simple: true, showTotal: false } : {}),
          style: { ...pagination?.style, flexWrap: 'wrap', rowGap: 8 },
        };

  return (
    <div
      ref={frameRef}
      className={styles.frame}
      data-adaptive-table
      style={{ minHeight: minBodyHeight + dimensions.chrome }}
    >
      <Table
        {...tableProps}
        className={[styles.table, tableProps.className].filter(Boolean).join(' ')}
        columns={canPin ? columns : columns.map((column) => ({ ...column, fixed: undefined }))}
        data={data}
        scroll={{ ...scroll, y: dimensions.body }}
        pagination={paginationProps}
        components={tableComponents}
        renderPagination={(node) => (
          <div ref={setPaginationElement} className={styles.pagination}>
            {node}
          </div>
        )}
        onChange={(...args) => {
          frameRef.current?.querySelector('[data-table-body]')?.scrollTo({ top: 0 });
          onChange?.(...args);
        }}
      />
    </div>
  );
}
